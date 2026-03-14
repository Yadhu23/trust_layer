"""
api.py
------
TrustLayer – Real-Time Data Ingestion API
FastAPI server that accepts data points from any source,
runs them through the TrustLayer engine, and returns a trust report.

Run with:
    uvicorn api:app --reload

Endpoints:
    POST /submit-data   → ingest a new data point, get trust result
    GET  /status        → current trust state for all sources
    POST /reset         → clear in-memory state (start fresh)
    GET  /              → health check / welcome
    POST /upload-csv    → upload CSV, run full trust pipeline, return results
    GET  /btc-price     → fetch live BTC price + simulated source values
    POST /process-tick  → process a single tick (live or test mode)
"""

import io
import json
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional

# Import the real-time functions from trust_engine (no ML, no DB)
from trust_engine import (
    process_new_data, get_current_trust_state, reset_realtime_state,
    run_trust_pipeline, compute_anomaly_scores, compute_consensus_scores,
    update_historical_trust, compute_final_score, classify_trust,
    interpret_source, _smoothed_score, _detect_trend, _compute_confidence,
    _build_reason, classify_reliability, classify_historic_status,
    compute_weighted_consensus,
    _reliability_index, _trust_state, _score_history,
    _total_events, _successful_events, _value_store, _SOURCES,
)
from services.btc_api import fetch_btc_price
from services.simulation import simulate_live_sources

# ─────────────────────────────────────────────────────────────
# APP SETUP
# ─────────────────────────────────────────────────────────────
app = FastAPI(
    title="TrustLayer API",
    description=(
        "Statistical Multi-Source Data Trust Engine — Real-Time Ingestion.\n\n"
        "POST data points from Source_A / Source_B / Source_C and receive "
        "an instant trust score, anomaly score, consensus score, and decision."
    ),
    version="2.0.0",
)

# ── CORS Middleware (allow React dev server) ──────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory RNG for live simulation ─────────────────────────
_rng = np.random.default_rng()


# ─────────────────────────────────────────────────────────────
# REQUEST & RESPONSE MODELS
# ─────────────────────────────────────────────────────────────

class DataPoint(BaseModel):
    """Schema for a single incoming data point."""
    source_id: str = Field(
        ...,
        description="Must be one of: Source_A, Source_B, Source_C",
        examples=["Source_A"],
    )
    value: float = Field(
        ...,
        description="The numerical sensor / stream reading.",
        examples=[123.45],
    )
    timestamp: int = Field(
        ...,
        description="Integer step number (used for tracking, not computation).",
        examples=[101],
    )


class TrustResult(BaseModel):
    """Schema for the trust engine's response."""
    source_id:          str
    timestamp:          int
    value:              float

    # ── Short-term scores ─────────────────────────────────────────
    anomaly_score:      float
    consensus_score:    float
    historical_trust:   float
    final_score:        float
    smoothed_score:     float
    trust_score:        float
    raw_trust_score:    float

    # ── Decision ──────────────────────────────────────────────────
    decision:           str
    decision_plain:     str
    trend:              str
    confidence:         float
    confidence_volatility: float
    reason:             str

    # ── Long-term Reliability Index ───────────────────────────────
    reliability_index:  float
    reliability_status: str

    # ── Historic Trust (cumulative success ratio) ─────────────────
    historic_trust:     float
    historic_status:    str


class TickRequest(BaseModel):
    """Request body for processing a single tick of data."""
    values: dict[str, float] = Field(
        ...,
        description="Source values, e.g. {'Source_A': 100.0, 'Source_B': 101.0, 'Source_C': 99.0}",
    )
    tick: int = Field(..., description="Current tick number")


# ─────────────────────────────────────────────────────────────
# ENDPOINTS
# ─────────────────────────────────────────────────────────────

@app.get("/", summary="Health check")
def root():
    """Simple health-check endpoint."""
    return {
        "status": "ok",
        "message": "TrustLayer API is running. POST to /submit-data to begin.",
    }


@app.post(
    "/submit-data",
    response_model=TrustResult,
    summary="Submit a new data point and receive a trust report",
)
def submit_data(point: DataPoint) -> TrustResult:
    """
    Accept a new data point from one of the three sources.
    """
    try:
        result = process_new_data(
            source_id=point.source_id,
            value=point.value,
            timestamp=point.timestamp,
        )
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    return TrustResult(**result)


@app.get("/status", summary="Current trust state for all sources")
def get_status():
    """Returns the current historical trust level, buffer size, and latest value."""
    return {
        "trust_state": get_current_trust_state(),
    }


@app.post("/reset", summary="Reset all in-memory state")
def reset():
    """Clears all in-memory buffers and resets trust to 0.5 for all sources."""
    reset_realtime_state()
    return {
        "status": "reset",
        "message": "All buffers cleared. Trust reset to 0.5 for all sources.",
    }


# ─────────────────────────────────────────────────────────────
# NEW ENDPOINTS FOR REACT FRONTEND
# ─────────────────────────────────────────────────────────────

@app.post("/upload-csv", summary="Upload CSV and run full trust pipeline")
async def upload_csv(file: UploadFile = File(...)):
    """
    Accept a CSV file with columns [timestamp, value],
    run the full trust pipeline, and return results as JSON.
    """
    try:
        contents = await file.read()
        raw_df = pd.read_csv(io.BytesIO(contents))

        if not {"timestamp", "value"}.issubset(raw_df.columns):
            raise HTTPException(
                status_code=400,
                detail="CSV must have 'timestamp' and 'value' columns."
            )

        results = run_trust_pipeline(raw_df)

        # Use pandas to_json (handles NaN → null natively) then parse back
        records = json.loads(results.to_json(orient="records"))

        # Also compute per-source interpretations for the latest timestamp
        last_ts = results["timestamp"].iloc[-1]
        latest = results[results["timestamp"] == last_ts]
        interpretations = {}
        for _, row in latest.iterrows():
            src = row["source"]
            interp = interpret_source(
                row["final_score"], 0.7,
                row["historical_trust"], row["final_score"],
                row["decision"]
            )
            interpretations[src] = {
                "value": float(row["value"]),
                "final_score": float(row["final_score"]),
                "decision": row["decision"],
                "historical_trust": float(row["historical_trust"]),
                "anomaly_score": float(row["anomaly_score"]),
                "consensus_score": float(row["consensus_score"]),
                **interp,
            }

        return {
            "records": records,
            "interpretations": interpretations,
            "total_rows": len(results),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/btc-price", summary="Fetch live BTC price with simulated sources")
def btc_price():
    """
    Fetch the current BTC price from external APIs and generate
    simulated source observations for trust analysis.
    """
    price = fetch_btc_price()
    values, true_value = simulate_live_sources(price, _rng)
    return {
        "base_price": price,
        "true_value": true_value,
        "sources": values,
    }


@app.post("/process-tick", summary="Process a single tick of data through the engine")
def process_tick(req: TickRequest):
    """
    Process source values for a single tick through the trust engine.
    Handles anomaly detection, consensus scoring, trust updates, and decisions.
    Returns detailed per-source results.
    """
    results = {}
    values = req.values
    tick = req.tick

    # 1. Append values to buffers
    for src, val in values.items():
        _value_store[src].append(float(val))

    # 2. Compute per-source metrics
    for src, val in values.items():
        # Anomaly detection
        series = pd.Series(_value_store[src])
        anom_df = compute_anomaly_scores(series, window=5)
        anom_score = float(anom_df["anomaly_score"].iloc[-1]) if not anom_df.empty else 0.0
        if np.isnan(anom_score):
            anom_score = 0.0

        # Consensus scoring
        active_srcs = [s for s in _SOURCES if len(_value_store[s]) > 0]
        sources_ready = len(active_srcs) >= 2

        if sources_ready:
            row_dict = {s: [_value_store[s][-1]] for s in active_srcs}
            cons_df = compute_consensus_scores(
                pd.DataFrame(row_dict), reliabilities=_reliability_index
            )
            if src in active_srcs:
                cs = float(cons_df.iloc[0][f"consensus_score_{src[-1]}"])
                w_cons = float(cons_df.iloc[0]["median_value"])
            else:
                cs = 0.5
                w_cons = val
        else:
            cs = 0.5
            w_cons = val
            cons_df = None

        # Performance
        tolerance = max(0.5, 0.08 * abs(w_cons)) + 1e-9
        perf = float(np.clip(1.0 - abs(val - w_cons) / tolerance, 0.0, 0.995))

        # Trust update
        old_trust = _trust_state[src]
        new_trust, _ = update_historical_trust(old_trust, anom_score, cs, performance=perf)
        _trust_state[src] = new_trust

        # Reliability update
        _reliability_index[src] = 0.995 * _reliability_index[src] + 0.005 * perf

        # Final score
        raw_score = compute_final_score(new_trust, anom_score, cs)
        _score_history[src].append(raw_score)
        smooth = _smoothed_score(src)

        # Classification
        dis_idx = float(cons_df.iloc[0]["disagreement_index"]) if cons_df is not None else 0.0
        is_ex = bool(cons_df.iloc[0].get("is_extreme_chaos", False)) if cons_df is not None else False

        decision = classify_trust(
            smooth,
            disagreement_index=dis_idx,
            anomaly_score=anom_score,
            weighted_mean=w_cons,
            is_extreme_chaos=is_ex,
        )

        # Historic counts
        _total_events[src] += 1
        if perf >= 0.6:
            _successful_events[src] += 1
        h_trust = _successful_events[src] / _total_events[src]

        # Trend & confidence
        trend = _detect_trend(src)
        confidence = _compute_confidence(smooth)

        # Interpretation
        interp = interpret_source(
            smooth, _reliability_index[src], h_trust, smooth, decision,
            disagreement_index=dis_idx, anomaly_score=anom_score,
            weighted_mean=w_cons,
        )

        results[src] = {
            "source_id": src,
            "tick": tick,
            "value": float(val),
            "anomaly_score": anom_score,
            "consensus_score": cs,
            "historical_trust": new_trust,
            "final_score": raw_score,
            "smoothed_score": smooth,
            "decision": decision,
            "trend": trend,
            "confidence": confidence,
            "reliability_index": _reliability_index[src],
            "reliability_status": classify_reliability(_reliability_index[src]),
            "historic_trust": h_trust,
            "historic_status": classify_historic_status(h_trust),
            "disagreement_index": dis_idx,
            "weighted_consensus": w_cons,
            "performance": perf,
            **interp,
        }

    return {"tick": tick, "sources": results}
