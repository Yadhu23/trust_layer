/**
 * Footer – App footer with branding.
 */
export default function Footer({ sidebarOpen }) {
    return (
        <footer
            className={`py-4 px-6 border-t text-center transition-all duration-300 lg:ml-64`}
            style={{ borderColor: 'var(--border-color)', background: 'rgba(10, 12, 16, 0.6)' }}
        >
            <p className="text-xs text-[var(--text-dim)]">
                TrustLayer · Built for a 20-hour hackathon · No ML · Pure stats 🛡️
            </p>
        </footer>
    )
}
