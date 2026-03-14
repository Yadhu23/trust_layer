/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'bg-primary': '#0a0c10',
                'bg-secondary': '#0d1117',
                'bg-card': 'rgba(22, 27, 34, 0.7)',
                'accent-blue': '#58a6ff',
                'accent-purple': '#bc8cff',
                'accent-cyan': '#39d353',
                'border-main': 'rgba(48, 54, 61, 0.6)',
                'text-main': '#e6edf3',
                'text-dim': '#8b949e',
                'trusted-green': '#3fb950',
                'monitor-yellow': '#d29922',
                'isolate-red': '#f85149',
            },
            fontFamily: {
                outfit: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out forwards',
                'slide-in': 'slideInRight 0.4s ease-out forwards',
                'float': 'float 3s ease-in-out infinite',
                'pulse-glow': 'pulseGlow 2s infinite',
            },
            keyframes: {
                fadeIn: {
                    from: { opacity: '0', transform: 'translateY(10px)' },
                    to: { opacity: '1', transform: 'translateY(0)' },
                },
                slideInRight: {
                    from: { opacity: '0', transform: 'translateX(20px)' },
                    to: { opacity: '1', transform: 'translateX(0)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-6px)' },
                },
                pulseGlow: {
                    '0%': { boxShadow: '0 0 5px rgba(88, 166, 255, 0.2)' },
                    '50%': { boxShadow: '0 0 20px rgba(88, 166, 255, 0.5)' },
                    '100%': { boxShadow: '0 0 5px rgba(88, 166, 255, 0.2)' },
                },
            },
        },
    },
    plugins: [],
}
