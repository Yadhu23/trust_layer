import { useState, useEffect, useRef, useCallback } from 'react'
import { Play, Square, RotateCcw, Radio, Zap } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import SourceCard from '../components/SourceCard'
import TrustChart from '../components/TrustChart'
import { getBtcPrice, processTick, resetEngine } from '../services/api'

/**
 * LiveModePage – Real-time BTC live stream with trust analysis.
 * Polls BTC price, runs source simulation, and displays trust results.
 */
export default function LiveModePage() {
    const [streaming, setStreaming] = useState(false)
    const [tick, setTick] = useState(0)
    const [records, setRecords] = useState([])
    const [latestSources, setLatestSources] = useState({})
    const [btcPrice, setBtcPrice] = useState(null)
    const [error, setError] = useState(null)
    const intervalRef = useRef(null)

    /** Single tick: fetch BTC price, simulate sources, process through engine */
    const runTick = useCallback(async (currentTick) => {
        try {
            // 1. Fetch BTC price + simulated source values
            const priceRes = await getBtcPrice()
            const { sources, base_price } = priceRes.data
            setBtcPrice(base_price)

            // 2. Process through trust engine
            const tickRes = await processTick(sources, currentTick)
            const tickData = tickRes.data

            // 3. Update state
            const newRecords = []
            const newLatest = {}

            Object.entries(tickData.sources).forEach(([srcId, srcData]) => {
                newRecords.push({
                    tick: currentTick,
                    source: srcId,
                    final: srcData.smoothed_score,
                    value: srcData.value,
                    decision: srcData.decision,
                })
                newLatest[srcId] = srcData
            })

            setRecords((prev) => [...prev, ...newRecords])
            setLatestSources(newLatest)
            setError(null)
        } catch (err) {
            setError(err.message || 'API connection error')
        }
    }, [])

    /** Start streaming */
    const handleStart = async () => {
        try {
            await resetEngine()
            setRecords([])
            setTick(0)
            setLatestSources({})
            setError(null)
            setStreaming(true)
        } catch (err) {
            setError('Failed to connect to backend API. Make sure uvicorn is running on port 8000.')
        }
    }

    /** Stop streaming */
    const handleStop = () => {
        setStreaming(false)
        if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
        }
    }

    /** Reset */
    const handleReset = async () => {
        handleStop()
        await resetEngine()
        setRecords([])
        setTick(0)
        setLatestSources({})
        setBtcPrice(null)
        setError(null)
    }

    /** Polling loop */
    useEffect(() => {
        if (streaming) {
            let currentTick = tick
            const poll = async () => {
                currentTick += 1
                setTick(currentTick)
                await runTick(currentTick)
            }
            poll() // run first tick immediately
            intervalRef.current = setInterval(poll, 2000)
        }
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
                intervalRef.current = null
            }
        }
    }, [streaming]) // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-extrabold mb-2">
                    <span className="mr-2">📡</span>
                    <span className="gradient-text">Live API Mode</span>
                    <span className="text-[var(--text-main)]"> — Bitcoin Feed</span>
                </h1>
                <p className="text-[var(--text-dim)]">
                    Streaming real-world BTC/USD price data across 3 simulated sources with live trust analysis.
                </p>
            </div>

            {/* Controls */}
            <GlassCard hover={false}>
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                        {!streaming ? (
                            <button
                                onClick={handleStart}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105"
                                style={{ background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))', color: 'white' }}
                            >
                                <Play size={16} /> Start Live Stream
                            </button>
                        ) : (
                            <button
                                onClick={handleStop}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105"
                                style={{ background: 'rgba(248, 81, 73, 0.2)', color: 'var(--isolate-red)', border: '1px solid var(--isolate-red)' }}
                            >
                                <Square size={16} /> Stop Stream
                            </button>
                        )}
                        <button
                            onClick={handleReset}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm border transition-all hover:bg-white/5"
                            style={{ borderColor: 'var(--border-color)' }}
                        >
                            <RotateCcw size={16} /> Reset
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        {streaming && (
                            <span className="flex items-center gap-2">
                                <span className="live-dot" />
                                <span className="text-sm font-semibold text-[var(--accent-cyan)]">LIVE</span>
                            </span>
                        )}
                        <span className="text-sm text-[var(--text-dim)]">
                            Tick: <span className="font-bold text-[var(--text-main)]">{tick}</span>
                        </span>
                    </div>
                </div>

                {error && (
                    <div className="mt-4 p-3 rounded-lg text-sm" style={{ background: 'rgba(248, 81, 73, 0.1)', border: '1px solid rgba(248, 81, 73, 0.2)', color: 'var(--isolate-red)' }}>
                        ⚠️ {error}
                    </div>
                )}
            </GlassCard>

            {/* BTC Price */}
            {btcPrice && (
                <div className="flex items-center gap-4 animate-fade-in">
                    <GlassCard hover={false} className="flex-1 !p-4 flex items-center gap-3">
                        <Zap size={20} className="text-[var(--monitor-yellow)]" />
                        <div>
                            <p className="text-xs text-[var(--text-dim)] uppercase tracking-wider">BTC/USD Base Price</p>
                            <p className="text-2xl font-extrabold gradient-text">${btcPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
                        </div>
                    </GlassCard>
                    <GlassCard hover={false} className="!p-4">
                        <p className="text-xs text-[var(--text-dim)] uppercase tracking-wider">Sources Active</p>
                        <p className="text-2xl font-extrabold text-[var(--accent-cyan)]">{Object.keys(latestSources).length}</p>
                    </GlassCard>
                    <GlassCard hover={false} className="!p-4">
                        <p className="text-xs text-[var(--text-dim)] uppercase tracking-wider">Data Points</p>
                        <p className="text-2xl font-extrabold text-[var(--accent-purple)]">{records.length}</p>
                    </GlassCard>
                </div>
            )}

            {/* Source Cards */}
            {Object.keys(latestSources).length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-fade-in">
                    {['Source_A', 'Source_B', 'Source_C'].map((srcId) => (
                        <SourceCard key={srcId} sourceId={srcId} data={latestSources[srcId]} />
                    ))}
                </div>
            )}

            {/* Trust Evolution Chart */}
            {records.length > 0 && (
                <TrustChart records={records} title="Live Trust Score Evolution" />
            )}

            {/* Prompt if not started */}
            {!streaming && records.length === 0 && !error && (
                <GlassCard hover={false} className="text-center !py-16">
                    <Radio size={48} className="mx-auto mb-4 text-[var(--text-dim)]" />
                    <h3 className="text-lg font-bold mb-2">Ready to stream</h3>
                    <p className="text-sm text-[var(--text-dim)]">
                        Click "Start Live Stream" to begin fetching real-time BTC prices from external APIs.
                    </p>
                    <p className="text-xs text-[var(--text-dim)] mt-2">
                        Make sure the backend is running: <code className="text-[var(--accent-blue)]">uvicorn api:app --reload</code>
                    </p>
                </GlassCard>
            )}
        </div>
    )
}
