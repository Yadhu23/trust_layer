import { Loader2 } from 'lucide-react'

/**
 * LoadingSpinner – Animated loading indicator.
 */
export default function LoadingSpinner({ text = 'Processing...', size = 'md' }) {
    const sizes = {
        sm: 'w-5 h-5',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
    }

    return (
        <div className="flex flex-col items-center justify-center gap-3 py-12">
            <Loader2
                className={`${sizes[size]} text-[var(--accent-blue)] animate-spin`}
            />
            <p className="text-sm text-[var(--text-dim)] font-medium">{text}</p>
        </div>
    )
}
