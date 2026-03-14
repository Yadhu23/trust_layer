import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts'
import GlassCard from './GlassCard'

const SOURCE_COLORS = {
    Source_A: '#58a6ff',
    Source_B: '#bc8cff',
    Source_C: '#f97583',
}

/**
 * TrustChart – Recharts-based line/area chart for trust evolution.
 * Accepts an array of records and displays trust scores over time.
 */
export default function TrustChart({ records, xKey = 'tick', title = 'Trust Score Evolution', type = 'area' }) {
    if (!records || records.length === 0) return null

    // Transform records: pivot from array of { tick, source, final } to { tick, Source_A, Source_B, Source_C }
    const pivoted = {}
    records.forEach((r) => {
        const key = r[xKey]
        if (!pivoted[key]) pivoted[key] = { [xKey]: key }
        pivoted[key][r.source] = parseFloat((r.final ?? r.smoothed_score ?? r.final_score ?? 0).toFixed(4))
    })
    const chartData = Object.values(pivoted).sort((a, b) => a[xKey] - b[xKey])

    // Determine which sources appear in the data
    const sources = [...new Set(records.map((r) => r.source))].filter(Boolean)

    const ChartComponent = type === 'area' ? AreaChart : LineChart

    return (
        <GlassCard hover={false}>
            <h3 className="text-sm font-bold mb-4 text-[var(--text-dim)]">{title}</h3>
            <ResponsiveContainer width="100%" height={300}>
                <ChartComponent data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(48, 54, 61, 0.3)" />
                    <XAxis
                        dataKey={xKey}
                        stroke="var(--text-dim)"
                        fontSize={11}
                        tickLine={false}
                    />
                    <YAxis
                        stroke="var(--text-dim)"
                        fontSize={11}
                        tickLine={false}
                        domain={[0, 1]}
                        tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
                    />
                    <Tooltip
                        contentStyle={{
                            background: 'rgba(13, 17, 23, 0.95)',
                            border: '1px solid rgba(48, 54, 61, 0.6)',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: 'var(--text-main)',
                        }}
                        formatter={(value) => [`${(value * 100).toFixed(1)}%`, '']}
                    />
                    <Legend
                        iconType="circle"
                        wrapperStyle={{ fontSize: '12px', color: 'var(--text-dim)' }}
                    />

                    {/* Trust threshold lines */}
                    <Line
                        type="monotone"
                        dataKey={() => 0.75}
                        stroke="rgba(63, 185, 80, 0.3)"
                        strokeDasharray="5 5"
                        dot={false}
                        name="Trusted Threshold"
                        legendType="none"
                    />
                    <Line
                        type="monotone"
                        dataKey={() => 0.45}
                        stroke="rgba(248, 81, 73, 0.3)"
                        strokeDasharray="5 5"
                        dot={false}
                        name="Isolate Threshold"
                        legendType="none"
                    />

                    {sources.map((src) =>
                        type === 'area' ? (
                            <Area
                                key={src}
                                type="monotone"
                                dataKey={src}
                                stroke={SOURCE_COLORS[src] || '#888'}
                                fill={SOURCE_COLORS[src] || '#888'}
                                fillOpacity={0.08}
                                strokeWidth={2}
                                dot={false}
                                activeDot={{ r: 4, fill: SOURCE_COLORS[src] }}
                                name={src.replace('_', ' ')}
                            />
                        ) : (
                            <Line
                                key={src}
                                type="monotone"
                                dataKey={src}
                                stroke={SOURCE_COLORS[src] || '#888'}
                                strokeWidth={2}
                                dot={false}
                                activeDot={{ r: 4, fill: SOURCE_COLORS[src] }}
                                name={src.replace('_', ' ')}
                            />
                        )
                    )}
                </ChartComponent>
            </ResponsiveContainer>
        </GlassCard>
    )
}
