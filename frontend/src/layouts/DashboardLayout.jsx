import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import Footer from '../components/Footer'

/**
 * DashboardLayout – Main application shell.
 * Wraps all pages with a persistent Navbar, collapsible Sidebar, and Footer.
 */
export default function DashboardLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(true)

    return (
        <div className="min-h-screen flex flex-col" style={{ background: 'radial-gradient(circle at top right, #161b22, #0d1117)' }}>
            {/* Top Navbar */}
            <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

            {/* Main content area with sidebar */}
            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar */}
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

                {/* Page content */}
                <main
                    className={`flex-1 overflow-y-auto transition-all duration-300 p-6 lg:p-8 lg:ml-64 ${sidebarOpen ? 'ml-0' : 'ml-0'}`}
                >
                    <div className="max-w-7xl mx-auto animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* Footer */}
            <Footer sidebarOpen={sidebarOpen} />
        </div>
    )
}
