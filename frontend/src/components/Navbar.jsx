import { Shield, Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const MODE_LABELS = {
    '/': '🏠 Home',
    '/csv': '📂 CSV Mode',
    '/live': '📡 Live API',
    '/test': '🧪 Stress Lab',
}

/**
 * Navbar – Top navigation bar with logo and mode indicator.
 */
export default function Navbar({ onToggleSidebar }) {
    const location = useLocation()
    const currentMode = MODE_LABELS[location.pathname] || 'Home'

    return (
        <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-3 border-b"
            style={{
                background: 'rgba(10, 12, 16, 0.85)',
                backdropFilter: 'blur(12px)',
                borderColor: 'var(--border-color)',
            }}>
            {/* Left – Logo & hamburger */}
            <div className="flex items-center gap-4">
                <button
                    onClick={onToggleSidebar}
                    className="p-2 rounded-lg transition-colors hover:bg-white/5 lg:hidden"
                    aria-label="Toggle sidebar"
                >
                    <Menu size={20} className="text-[var(--text-dim)]" />
                </button>

                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl" style={{ background: 'linear-gradient(135deg, rgba(88,166,255,0.15), rgba(188,140,255,0.15))' }}>
                        <Shield size={22} className="text-[var(--accent-blue)]" />
                    </div>
                    <div>
                        <h1 className="text-lg font-extrabold leading-tight">
                            <span className="gradient-text">TrustLayer</span>
                        </h1>
                        <p className="text-xs text-[var(--text-dim)] -mt-0.5">Data Trust Engine</p>
                    </div>
                </div>
            </div>

            {/* Right – Mode indicator */}
            <div className="flex items-center gap-4">
                <span className="text-sm font-semibold px-3 py-1.5 rounded-full border"
                    style={{
                        background: 'rgba(88, 166, 255, 0.08)',
                        borderColor: 'rgba(88, 166, 255, 0.2)',
                        color: 'var(--accent-blue)',
                    }}>
                    {currentMode}
                </span>
                <span className="text-xs font-medium px-2 py-1 rounded-md"
                    style={{ background: 'rgba(57, 211, 83, 0.1)', color: 'var(--accent-cyan)' }}>
                    v2.0
                </span>
            </div>
        </nav>
    )
}
