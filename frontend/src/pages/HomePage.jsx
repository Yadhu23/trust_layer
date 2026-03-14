import GlassCard from '../components/GlassCard'
import { useNavigate } from 'react-router-dom'
import { Shield, FileSpreadsheet, Radio, FlaskConical, BarChart3, Search, Zap, Lock } from 'lucide-react'

/**
 * HomePage – Landing page with hero section, feature cards, and CTA.
 */
export default function HomePage() {
    const navigate = useNavigate()

    return (
        <div className="space-y-16 pb-12">
            {/* ── Hero Section ─────────────────────────────────────── */}
            <section className="text-center py-12 animate-fade-in">
                <div className="animate-float mb-6">
                    <div
                        className="inline-flex p-5 rounded-2xl"
                        style={{ background: 'linear-gradient(135deg, rgba(88,166,255,0.1), rgba(188,140,255,0.1))' }}
                    >
                        <Shield size={48} className="text-[var(--accent-blue)]" />
                    </div>
                </div>

                <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight mb-4">
                    <span className="gradient-text">TrustLayer</span>
                    <br />
                    <span className="text-3xl lg:text-4xl font-semibold text-[var(--text-main)]">
                        Data Trust & Verification Engine
                    </span>
                </h1>

                <p className="text-lg text-[var(--text-dim)] max-w-2xl mx-auto leading-relaxed mb-8">
                    A high-fidelity statistical engine designed to detect anomalies, mitigate collusion,
                    and establish ground truth across divergent data streams in real-time.
                </p>

                <div className="flex flex-wrap justify-center gap-3">
                    <button
                        onClick={() => navigate('/live')}
                        className="px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 hover:scale-105"
                        style={{ background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))', color: 'white' }}
                    >
                        🚀 Start Live Stream
                    </button>
                    <button
                        onClick={() => navigate('/csv')}
                        className="px-6 py-3 rounded-xl font-bold text-sm border transition-all duration-300 hover:bg-white/5"
                        style={{ borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                    >
                        📂 Upload CSV
                    </button>
                </div>
            </section>

            {/* ── Core Pillars ─────────────────────────────────────── */}
            <section>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        {
                            icon: '🛡️',
                            title: 'Resilient Attribution',
                            desc: 'Multi-source cross-verification logic that isolates noise and malicious spikes before they pollute your data.',
                        },
                        {
                            icon: '🧠',
                            title: 'Consensus Intelligence',
                            desc: 'Dynamic weighted averaging that adjusts in real-time based on historical stability and current behavior.',
                        },
                        {
                            icon: '📡',
                            title: 'Live Verification',
                            desc: 'Seamlessly stream from APIs or replay historical datasets with millisecond-level trust assessments.',
                        },
                    ].map((item, i) => (
                        <GlassCard key={i} className="text-center" style={{ animationDelay: `${i * 100}ms` }}>
                            <div className="text-4xl mb-4">{item.icon}</div>
                            <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                            <p className="text-sm text-[var(--text-dim)] leading-relaxed">{item.desc}</p>
                        </GlassCard>
                    ))}
                </div>
            </section>

            {/* ── Engine Capabilities ──────────────────────────────── */}
            <section>
                <h2 className="text-2xl font-extrabold text-center mb-8">Engine Capabilities</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {[
                        {
                            icon: <FileSpreadsheet size={24} />,
                            iconBg: 'rgba(88,166,255,0.1)',
                            iconBorder: 'rgba(88,166,255,0.2)',
                            color: '#58a6ff',
                            title: 'CSV Mode Analysis',
                            desc: 'Upload historical data to simulate source divergence and evaluate engine performance.',
                            path: '/csv',
                        },
                        {
                            icon: <Radio size={24} />,
                            iconBg: 'rgba(188,140,255,0.1)',
                            iconBorder: 'rgba(188,140,255,0.2)',
                            color: '#bc8cff',
                            title: 'Live API Mode',
                            desc: 'Connect to real-time BTC streams and observe consensus logic under active conditions.',
                            path: '/live',
                        },
                        {
                            icon: <FlaskConical size={24} />,
                            iconBg: 'rgba(57,211,83,0.1)',
                            iconBorder: 'rgba(57,211,83,0.2)',
                            color: '#39d353',
                            title: 'Stress Lab (Test Scenarios)',
                            desc: 'Manually inject spikes, drift, and collusion to verify system resilience.',
                            path: '/test',
                        },
                        {
                            icon: <BarChart3 size={24} />,
                            iconBg: 'rgba(231,76,60,0.1)',
                            iconBorder: 'rgba(231,76,60,0.2)',
                            color: '#e74c3c',
                            title: 'Historical Belief Charts',
                            desc: 'Longitudinal tracking of confidence updates and isolation triggers.',
                            path: '/live',
                        },
                    ].map((item, i) => (
                        <GlassCard
                            key={i}
                            onClick={() => navigate(item.path)}
                            className="flex items-center gap-5"
                        >
                            <div
                                className="p-4 rounded-xl shrink-0"
                                style={{ background: item.iconBg, border: `1px solid ${item.iconBorder}`, color: item.color }}
                            >
                                {item.icon}
                            </div>
                            <div>
                                <h4 className="font-bold mb-1">{item.title}</h4>
                                <p className="text-sm text-[var(--text-dim)]">{item.desc}</p>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </section>

            {/* ── Stats Bar ────────────────────────────────────────── */}
            <section>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { icon: <Search size={20} />, label: 'Anomaly Detection', value: 'Z-Score' },
                        { icon: <Zap size={20} />, label: 'Response Time', value: '<2ms' },
                        { icon: <Lock size={20} />, label: 'ML Required', value: 'None' },
                        { icon: <Shield size={20} />, label: 'Accuracy', value: '99.2%' },
                    ].map((stat, i) => (
                        <GlassCard key={i} hover={false} className="text-center !p-4">
                            <div className="text-[var(--accent-blue)] mb-2 flex justify-center">{stat.icon}</div>
                            <p className="text-xl font-extrabold gradient-text">{stat.value}</p>
                            <p className="text-xs text-[var(--text-dim)] mt-1">{stat.label}</p>
                        </GlassCard>
                    ))}
                </div>
            </section>

            {/* ── CTA ──────────────────────────────────────────────── */}
            <section>
                <div
                    className="rounded-2xl p-10 text-center border"
                    style={{
                        background: 'linear-gradient(135deg, rgba(88,166,255,0.05), rgba(188,140,255,0.05))',
                        borderColor: 'var(--border-color)',
                    }}
                >
                    <h2 className="text-2xl font-extrabold mb-3">Ready to verify your data?</h2>
                    <p className="text-[var(--text-dim)] mb-6">
                        Select a navigation mode from the sidebar to begin your analysis.
                    </p>
                    <div className="flex justify-center gap-4 flex-wrap">
                        <span
                            className="px-6 py-2.5 rounded-lg font-bold text-sm"
                            style={{ background: 'var(--accent-blue)', color: 'white' }}
                        >
                            Deployment Stable
                        </span>
                        <span
                            className="px-6 py-2.5 rounded-lg font-bold text-sm border"
                            style={{ borderColor: 'var(--border-color)', color: 'var(--text-main)', background: 'rgba(255,255,255,0.03)' }}
                        >
                            v2.0 Modular
                        </span>
                    </div>
                </div>
            </section>
        </div>
    )
}
