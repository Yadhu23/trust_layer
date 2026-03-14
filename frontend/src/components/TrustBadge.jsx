/**
 * TrustBadge – Color-coded trust decision badge.
 * Displays "Trusted", "Monitor", or "Isolate" with appropriate styling.
 */
export default function TrustBadge({ decision }) {
    const dec = (decision || '').toLowerCase()

    let badgeClass = 'badge-monitor'
    let label = 'Monitor'
    let icon = '⚠️'

    if (dec.includes('trusted') || dec.includes('trust')) {
        badgeClass = 'badge-trusted'
        label = 'Trusted'
        icon = '✅'
    } else if (dec.includes('isolat')) {
        badgeClass = 'badge-isolate'
        label = 'Isolate'
        icon = '🚨'
    } else if (dec.includes('monitor')) {
        badgeClass = 'badge-monitor'
        label = 'Monitor'
        icon = '⚠️'
    }

    return (
        <span className={`badge ${badgeClass}`}>
            {icon} {label}
        </span>
    )
}
