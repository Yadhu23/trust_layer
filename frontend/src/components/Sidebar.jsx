import { NavLink } from 'react-router-dom'
import { Home, FileSpreadsheet, Radio, FlaskConical, X } from 'lucide-react'

const NAV_ITEMS = [
    { to: '/', label: 'Home', icon: Home, emoji: '🏠' },
    { to: '/csv', label: 'CSV Mode', icon: FileSpreadsheet, emoji: '📂' },
    { to: '/live', label: 'Live API', icon: Radio, emoji: '📡' },
    { to: '/test', label: 'Stress Lab', icon: FlaskConical, emoji: '🧪' },
]

/**
 * Sidebar – Persistent navigation with mode links.
 * Collapsible on desktop, overlay on mobile.
 */
export default function Sidebar({ isOpen, onClose }) {
    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar panel */}
            <aside
                className={`
          fixed top-[57px] left-0 z-40 h-[calc(100vh-57px)] w-64
          border-r flex flex-col
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
                style={{
                    background: 'var(--bg-primary)',
                    borderColor: 'var(--border-color)',
                }}
            >
                {/* Close button (mobile) */}
                <div className="flex justify-between items-center px-5 py-4 lg:hidden">
                    <span className="font-bold text-sm text-[var(--text-dim)]">Navigation</span>
                    <button onClick={onClose} className="p-1 rounded hover:bg-white/5">
                        <X size={18} className="text-[var(--text-dim)]" />
                    </button>
                </div>

                {/* Engine Control Header */}
                <div className="px-5 py-4 hidden lg:block">
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--text-dim)]">
                        ⚙️ Engine Control
                    </h2>
                </div>

                {/* Nav links */}
                <nav className="flex-1 px-3 space-y-1">
                    {NAV_ITEMS.map(({ to, label, icon: Icon, emoji }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200
                ${isActive
                                    ? 'text-[var(--accent-blue)]'
                                    : 'text-[var(--text-dim)] hover:text-[var(--text-main)] hover:bg-white/5'
                                }`
                            }
                            style={({ isActive }) => isActive ? {
                                background: 'rgba(88, 166, 255, 0.08)',
                                borderLeft: '3px solid var(--accent-blue)',
                            } : {}}
                        >
                            <span className="text-lg">{emoji}</span>
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Bottom info */}
                <div className="px-5 py-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                    <div className="glass-card !p-3 !rounded-lg" style={{ transform: 'none', boxShadow: 'none' }}>
                        <p className="text-xs font-semibold text-[var(--text-dim)]">
                            🛡️ No ML · Pure Stats
                        </p>
                        <p className="text-[10px] text-[var(--text-dim)] mt-1">
                            Statistical Trust Scoring v2.0
                        </p>
                    </div>
                </div>
            </aside>
        </>
    )
}
