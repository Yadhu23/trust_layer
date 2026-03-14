import { useState } from 'react'
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import SourceCard from '../components/SourceCard'
import TrustChart from '../components/TrustChart'
import LoadingSpinner from '../components/LoadingSpinner'
import { uploadCsv } from '../services/api'

/**
 * CsvModePage – Upload CSV files and analyze trust scores.
 */
export default function CsvModePage() {
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [results, setResults] = useState(null)

    const handleFileSelect = (e) => {
        const selected = e.target.files[0]
        if (selected) {
            setFile(selected)
            setError(null)
            setResults(null)
        }
    }

    const handleUpload = async () => {
        if (!file) return
        setLoading(true)
        setError(null)

        try {
            const response = await uploadCsv(file)
            setResults(response.data)
        } catch (err) {
            setError(err.response?.data?.detail || err.message || 'Failed to process CSV')
        } finally {
            setLoading(false)
        }
    }

    const handleReset = () => {
        setFile(null)
        setResults(null)
        setError(null)
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-extrabold mb-2">
                    <span className="mr-2">📂</span>
                    <span className="gradient-text">CSV Mode</span>
                    <span className="text-[var(--text-main)]"> — Historical Analysis</span>
                </h1>
                <p className="text-[var(--text-dim)]">
                    Upload a CSV dataset with <code className="text-[var(--accent-blue)] font-mono text-sm">timestamp</code> and{' '}
                    <code className="text-[var(--accent-blue)] font-mono text-sm">value</code> columns to simulate multi-source trust evaluation.
                </p>
            </div>

            {/* Upload area */}
            {!results && (
                <GlassCard hover={false}>
                    <div
                        className="border-2 border-dashed rounded-xl p-12 text-center transition-colors"
                        style={{ borderColor: file ? 'var(--accent-blue)' : 'var(--border-color)' }}
                    >
                        <input
                            type="file"
                            accept=".csv"
                            onChange={handleFileSelect}
                            className="hidden"
                            id="csv-upload"
                        />
                        <label htmlFor="csv-upload" className="cursor-pointer">
                            <div className="flex flex-col items-center gap-4">
                                {file ? (
                                    <FileSpreadsheet size={48} className="text-[var(--accent-blue)]" />
                                ) : (
                                    <Upload size={48} className="text-[var(--text-dim)]" />
                                )}
                                <div>
                                    <p className="text-lg font-bold mb-1">
                                        {file ? file.name : 'Click to select CSV file'}
                                    </p>
                                    <p className="text-sm text-[var(--text-dim)]">
                                        {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Drag & drop or click to browse'}
                                    </p>
                                </div>
                            </div>
                        </label>

                        {file && (
                            <div className="flex justify-center gap-3 mt-6">
                                <button
                                    onClick={handleUpload}
                                    disabled={loading}
                                    className="px-6 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105 disabled:opacity-50"
                                    style={{ background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))', color: 'white' }}
                                >
                                    {loading ? 'Processing...' : '🚀 Analyze Trust'}
                                </button>
                                <button
                                    onClick={handleReset}
                                    className="px-6 py-2.5 rounded-xl font-bold text-sm border transition-all hover:bg-white/5"
                                    style={{ borderColor: 'var(--border-color)' }}
                                >
                                    Clear
                                </button>
                            </div>
                        )}
                    </div>

                    {loading && <LoadingSpinner text="Running trust pipeline..." />}

                    {error && (
                        <div className="flex items-center gap-3 mt-4 p-4 rounded-xl" style={{ background: 'rgba(248, 81, 73, 0.1)', border: '1px solid rgba(248, 81, 73, 0.3)' }}>
                            <AlertCircle size={20} className="text-[var(--isolate-red)] shrink-0" />
                            <p className="text-sm text-[var(--isolate-red)]">{error}</p>
                        </div>
                    )}
                </GlassCard>
            )}

            {/* Results */}
            {results && (
                <div className="space-y-8 animate-fade-in">
                    {/* Summary bar */}
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <h2 className="text-xl font-bold">Analysis Complete</h2>
                            <p className="text-sm text-[var(--text-dim)]">{results.total_rows} data points processed</p>
                        </div>
                        <button
                            onClick={handleReset}
                            className="px-5 py-2 rounded-xl text-sm font-semibold border transition-all hover:bg-white/5"
                            style={{ borderColor: 'var(--border-color)' }}
                        >
                            🔄 New Analysis
                        </button>
                    </div>

                    {/* Source cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {Object.entries(results.interpretations || {}).map(([sourceId, data]) => (
                            <SourceCard key={sourceId} sourceId={sourceId} data={data} />
                        ))}
                    </div>

                    {/* Trust chart */}
                    <TrustChart
                        records={results.records?.map(r => ({
                            tick: r.timestamp,
                            source: r.source,
                            final: r.final_score,
                        })) || []}
                        xKey="tick"
                        title="Trust Score Evolution"
                    />

                    {/* Data table */}
                    <GlassCard hover={false}>
                        <h3 className="text-sm font-bold mb-4 text-[var(--text-dim)]">Pipeline Results (Latest 20)</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                                <thead>
                                    <tr className="border-b" style={{ borderColor: 'var(--border-color)' }}>
                                        {['Timestamp', 'Source', 'Value', 'Anomaly', 'Consensus', 'Trust', 'Decision'].map(h => (
                                            <th key={h} className="px-3 py-2 text-left text-[var(--text-dim)] font-semibold uppercase tracking-wider">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {(results.records || []).slice(-20).map((r, i) => (
                                        <tr key={i} className="border-b hover:bg-white/[0.02] transition-colors" style={{ borderColor: 'rgba(48,54,61,0.3)' }}>
                                            <td className="px-3 py-2 font-mono">{r.timestamp}</td>
                                            <td className="px-3 py-2 font-semibold">{r.source}</td>
                                            <td className="px-3 py-2 font-mono">{typeof r.value === 'number' ? r.value.toFixed(3) : r.value}</td>
                                            <td className="px-3 py-2">{typeof r.anomaly_score === 'number' ? (r.anomaly_score * 100).toFixed(0) + '%' : '-'}</td>
                                            <td className="px-3 py-2">{typeof r.consensus_score === 'number' ? (r.consensus_score * 100).toFixed(0) + '%' : '-'}</td>
                                            <td className="px-3 py-2 font-bold">{typeof r.final_score === 'number' ? (r.final_score * 100).toFixed(0) + '%' : '-'}</td>
                                            <td className="px-3 py-2">{r.decision}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>
                </div>
            )}
        </div>
    )
}
