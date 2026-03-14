import TrustBadge from './TrustBadge'
import GlassCard from './GlassCard'

/**
 * SourceCard – Displays trust metrics for a single data source.
 * Shows value, trust score bar, decision badge, and interpretation.
 */
export default function SourceCard({ sourceId, data }) {
    if (!data) return null

    const {
        value,
        smoothed_score,
        final_score,
        decision,
        anomaly_score,
        consensus_score,
        historical_trust,
        trend,
        confidence,
        reliability_index,
        reliability_status,
        historic_trust,
        historic_status,
        recommendation,
    } = data

    const score = smoothed_score ?? final_score ?? 0
    const scorePercent = Math.round(score * 100)

    // Score bar color
    let barColor = 'var(--monitor-yellow)'
    if (score >= 0.75) barColor = 'var(--trusted-green)'
    else if (score < 0.45) barColor = 'var(--isolate-red)'

    // Source label colors
    const sourceColors = {
        Source_A: '#58a6ff',
        Source_B: '#bc8cff',
        Source_C: '#f97583',
    }

    return (
        <GlassCard className="animate-slide-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: sourceColors[sourceId] || 'var(--accent-blue)' }}
                    />
                    <h3 className="font-bold text-base">{sourceId.replace('_', ' ')}</h3>
                </div>
                <TrustBadge decision={decision} />
            </div>

            {/* Value */}
            <div className="mb-4">
                <p className="text-2xl font-extrabold" style={{ color: sourceColors[sourceId] }}>
                    {typeof value === 'number' ? (value > 1000 ? `$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : value.toFixed(3)) : value}
                </p>
            </div>

            {/* Trust Score Bar */}
            <div className="mb-4">
                <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[var(--text-dim)] font-semibold">Trust Score</span>
                    <span className="font-bold" style={{ color: barColor }}>{scorePercent}%</span>
                </div>
                <div className="w-full h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${scorePercent}%`, backgroundColor: barColor }}
                    />
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
                {anomaly_score !== undefined && (
                    <MetricItem label="Anomaly" value={(anomaly_score * 100).toFixed(0) + '%'} />
                )}
                {consensus_score !== undefined && (
                    <MetricItem label="Consensus" value={(consensus_score * 100).toFixed(0) + '%'} />
                )}
                {trend && (
                    <MetricItem label="Trend" value={trend} icon={trend === 'improving' ? '📈' : trend === 'degrading' ? '📉' : '➡️'} />
                )}
                {confidence !== undefined && (
                    <MetricItem label="Confidence" value={(confidence * 100).toFixed(0) + '%'} />
                )}
            </div>

            {/* Reliability & Historic Status */}
            {(reliability_status || historic_status) && (
                <div className="border-t pt-3 mt-2 space-y-1" style={{ borderColor: 'var(--border-color)' }}>
                    {reliability_status && (
                        <p className="text-xs text-[var(--text-dim)]">
                            <span className="font-semibold">Reliability:</span> {reliability_status}
                            {reliability_index !== undefined && ` (${(reliability_index * 100).toFixed(0)}%)`}
                        </p>
                    )}
                    {historic_status && (
                        <p className="text-xs text-[var(--text-dim)]">
                            <span className="font-semibold">Historic:</span> {historic_status}
                            {historic_trust !== undefined && ` (${(historic_trust * 100).toFixed(0)}%)`}
                        </p>
                    )}
                </div>
            )}

            {/* Recommendation */}
            {recommendation && (
                <div className="mt-3 p-3 rounded-lg text-xs" style={{ background: 'rgba(88, 166, 255, 0.05)', borderLeft: '3px solid var(--accent-blue)' }}>
                    <p className="font-semibold text-[var(--accent-blue)] mb-1">🧠 Engine Conclusion</p>
                    <p className="text-[var(--text-dim)] leading-relaxed">{recommendation}</p>
                </div>
            )}
        </GlassCard>
    )
}

/** Small metric item */
function MetricItem({ label, value, icon }) {
    return (
        <div className="p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
            <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider">{label}</p>
            <p className="text-sm font-bold mt-0.5">
                {icon && <span className="mr-1">{icon}</span>}
                {value}
            </p>
        </div>
    )
}
