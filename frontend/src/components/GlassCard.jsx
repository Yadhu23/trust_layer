/**
 * GlassCard – Reusable glassmorphism container.
 */
export default function GlassCard({ children, className = '', hover = true, style = {}, onClick }) {
    return (
        <div
            onClick={onClick}
            className={`glass-card ${hover ? '' : '!transform-none !shadow-none'} ${onClick ? 'cursor-pointer' : ''} ${className}`}
            style={style}
        >
            {children}
        </div>
    )
}
