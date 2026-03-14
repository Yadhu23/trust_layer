import { useState, useEffect, useRef, useCallback } from 'react'
import { Play, Square, RotateCcw, FlaskConical, ChevronDown } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import SourceCard from '../components/SourceCard'
import TrustChart from '../components/TrustChart'
import { processTick, resetEngine } from '../services/api'

/**
 * Test scenarios – each defines data generation logic and expectations.
 */
const SCENARIOS = {
    'Stable Baseline': {
        desc: 'Ensure system behaves calmly under normal noise. true_value = 100',
        expected: 'All trust scores remain high; no isolation.',
        maxTicks: 50,
        generate: (tick) => ({
            Source_A: 100 + (Math.random() - 0.5) * 1.0,
            Source_B: 100 + (Math.random() - 0.5) * 1.6,
            Source_C: 100 + (Math.random() - 0.5) * 2.0,
        }),
    },
    'Sudden Spike Event': {
        desc: 'Source A spikes at tick 20, then recovers.',
        expected: 'Source A trust drops sharply; recovers after stabilization.',
        maxTicks: 40,
        generate: (tick) => ({
            Source_A: tick === 20 ? 150 : 100 + (Math.random() - 0.5) * 1.0,
            Source_B: 100 + (Math.random() - 0.5) * 1.6,
            Source_C: 100 + (Math.random() - 0.5) * 2.0,
        }),
    },
    'Two Sources Colluding': {
        desc: 'Source B & C deviate together from Source A.',
        expected: 'Weighted consensus protects A; B & C penalized.',
        maxTicks: 40,
        generate: (tick) => ({
            Source_A: 100 + (Math.random() - 0.5) * 0.2,
            Source_B: tick > 10 ? 140 + (Math.random() - 0.5) * 0.5 : 100 + (Math.random() - 0.5) * 20,
            Source_C: tick > 10 ? 142 + (Math.random() - 0.5) * 0.5 : 100 + (Math.random() - 0.5) * 24,
        }),
    },
    'Gradual Drift': {
        desc: 'Source A slowly drifts away from ground truth.',
        expected: 'Trust decays gradually; eventual isolation.',
        maxTicks: 60,
        generate: (tick) => ({
            Source_A: 100 + tick * 0.5,
            Source_B: 100 + (Math.random() - 0.5) * 0.5,
            Source_C: 100 + (Math.random() - 0.5) * 0.5,
        }),
    },
    'Recovery Mode': {
        desc: 'Source B is noisy for 30 ticks, then stabilizes.',
        expected: "B's trust climbs back after behavior improves.",
        maxTicks: 70,
        generate: (tick) => ({
            Source_A: 100 + (Math.random() - 0.5) * 0.5,
            Source_B: tick <= 30 ? 100 + (Math.random() - 0.5) * 40 : 100 + (Math.random() - 0.5) * 1.0,
            Source_C: 100 + (Math.random() - 0.5) * 0.5,
        }),
    },
    'Total Conflict Chaos': {
        desc: 'All sources report wildly different constant values.',
        expected: 'System isolates all; high disagreement index.',
        maxTicks: 30,
        generate: () => ({
            Source_A: 100,
            Source_B: 150,
            Source_C: 200,
        }),
    },
    'Perfect Agreement': {
        desc: 'All sources identical for every tick.',
        expected: 'Trust rises steadily to ceiling.',
        maxTicks: 50,
        generate: () => ({
            Source_A: 100,
            Source_B: 100,
            Source_C: 100,
        }),
    },
}

/**
 * TestModePage – Stress testing lab with automated scenarios.
 */
export default function TestModePage() {
    const [selectedScenario, setSelectedScenario] = useState('Stable Baseline')
    const [running, setRunning] = useState(false)
    const [tick, setTick] = useState(0)
    const [records, setRecords] = useState([])
    const [latestSources, setLatestSources] = useState({})
    const [error, setError] = useState(null)
    const [dropdownOpen, setDropdownOpen] = useState(false)
    const intervalRef = useRef(null)

    const scenario = SCENARIOS[selectedScenario]

    /** Run one tick */
    const runOneTick = useCallback(async (currentTick) => {
        try {
            const values = scenario.generate(currentTick)
            const res = await processTick(values, currentTick)
            const data = res.data

            const newRecords = []
            const newLatest = {}
            Object.entries(data.sources).forEach(([srcId, srcData]) => {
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

            // Stop if max ticks reached
            if (currentTick >= scenario.maxTicks) {
                setRunning(false)
            }
        } catch (err) {
            setError(err.message || 'API connection error. Is uvicorn running?')
            setRunning(false)
        }
    }, [scenario])

    /** Start scenario */
    const handleStart = async () => {
        try {
            await resetEngine()
            setRecords([])
            setTick(0)
            setLatestSources({})
            setError(null)
            setRunning(true)
        } catch {
            setError('Failed to connect to backend API.')
        }
    }

    /** Stop scenario */
    const handleStop = () => {
        setRunning(false)
    }

    /** Reset */
    const handleReset = async () => {
        setRunning(false)
        if (intervalRef.current) clearInterval(intervalRef.current)
        await resetEngine().catch(() => { })
        setRecords([])
        setTick(0)
        setLatestSources({})
        setError(null)
    }

    /** Interval */
    useEffect(() => {
        if (running) {
            let currentTick = tick
            const poll = async () => {
                currentTick += 1
                setTick(currentTick)
                await runOneTick(currentTick)
                if (currentTick >= scenario.maxTicks) {
                    clearInterval(intervalRef.current)
                }
            }
            poll()
            intervalRef.current = setInterval(poll, 200)
        }
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
                intervalRef.current = null
            }
        }
    }, [running]) // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-extrabold mb-2">
                    <span className="mr-2">🧪</span>
                    <span className="gradient-text">Stress Lab</span>
                    <span className="text-[var(--text-main)]"> — Test Scenarios</span>
                </h1>
                <p className="text-[var(--text-dim)]">
                    Inject spikes, drift, collusion, and chaos to validate the trust engine under extreme conditions.
                </p>
            </div>

            {/* Scenario Selector */}
            <GlassCard hover={false}>
                <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
                    {/* Dropdown */}
                    <div className="relative flex-1">
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            disabled={running}
                            className="w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-colors disabled:opacity-50"
                            style={{ borderColor: 'var(--border-color)', background: 'rgba(255,255,255,0.02)' }}
                        >
                            <span className="font-semibold">{selectedScenario}</span>
                            <ChevronDown size={16} className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {dropdownOpen && (
                            <div
                                className="absolute top-full left-0 w-full mt-2 rounded-xl border overflow-hidden z-50"
                                style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
                            >
                                {Object.keys(SCENARIOS).map((name) => (
                                    <button
                                        key={name}
                                        onClick={() => { setSelectedScenario(name); setDropdownOpen(false) }}
                                        className={`w-full text-left px-4 py-3 text-sm transition-colors hover:bg-white/5 ${name === selectedScenario ? 'text-[var(--accent-blue)] font-bold' : 'text-[var(--text-dim)]'
                                            }`}
                                    >
                                        {name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-3">
                        {!running ? (
                            <button
                                onClick={handleStart}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105"
                                style={{ background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))', color: 'white' }}
                            >
                                <Play size={16} /> Run Scenario
                            </button>
                        ) : (
                            <button
                                onClick={handleStop}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm"
                                style={{ background: 'rgba(248, 81, 73, 0.2)', color: 'var(--isolate-red)', border: '1px solid var(--isolate-red)' }}
                            >
                                <Square size={16} /> Stop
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
                </div>

                {/* Scenario info */}
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg" style={{ background: 'rgba(88, 166, 255, 0.05)', borderLeft: '3px solid var(--accent-blue)' }}>
                        <p className="text-xs font-semibold text-[var(--accent-blue)] mb-1">📋 Scenario</p>
                        <p className="text-sm text-[var(--text-dim)]">{scenario.desc}</p>
                    </div>
                    <div className="p-3 rounded-lg" style={{ background: 'rgba(57, 211, 83, 0.05)', borderLeft: '3px solid var(--accent-cyan)' }}>
                        <p className="text-xs font-semibold text-[var(--accent-cyan)] mb-1">✅ Expected Outcome</p>
                        <p className="text-sm text-[var(--text-dim)]">{scenario.expected}</p>
                    </div>
                </div>

                {/* Progress */}
                {(running || records.length > 0) && (
                    <div className="mt-4">
                        <div className="flex justify-between text-xs mb-1.5">
                            <span className="text-[var(--text-dim)]">Progress</span>
                            <span className="font-bold">{tick} / {scenario.maxTicks}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                            <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                    width: `${Math.min((tick / scenario.maxTicks) * 100, 100)}%`,
                                    background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-purple))',
                                }}
                            />
                        </div>
                    </div>
                )}

                {error && (
                    <div className="mt-4 p-3 rounded-lg text-sm" style={{ background: 'rgba(248, 81, 73, 0.1)', color: 'var(--isolate-red)' }}>
                        ⚠️ {error}
                    </div>
                )}
            </GlassCard>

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
                <TrustChart records={records} title={`Trust Evolution — ${selectedScenario}`} />
            )}

            {/* Empty state */}
            {!running && records.length === 0 && !error && (
                <GlassCard hover={false} className="text-center !py-16">
                    <FlaskConical size={48} className="mx-auto mb-4 text-[var(--text-dim)]" />
                    <h3 className="text-lg font-bold mb-2">Select a scenario and run</h3>
                    <p className="text-sm text-[var(--text-dim)]">
                        Choose a test scenario from the dropdown above and click "Run Scenario" to begin.
                    </p>
                    <p className="text-xs text-[var(--text-dim)] mt-2">
                        Backend required: <code className="text-[var(--accent-blue)]">uvicorn api:app --reload</code>
                    </p>
                </GlassCard>
            )}
        </div>
    )
}
