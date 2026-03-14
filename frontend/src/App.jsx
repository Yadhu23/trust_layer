import { Routes, Route } from 'react-router-dom'
import DashboardLayout from './layouts/DashboardLayout'
import HomePage from './pages/HomePage'
import CsvModePage from './pages/CsvModePage'
import LiveModePage from './pages/LiveModePage'
import TestModePage from './pages/TestModePage'

function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/csv" element={<CsvModePage />} />
        <Route path="/live" element={<LiveModePage />} />
        <Route path="/test" element={<TestModePage />} />
      </Route>
    </Routes>
  )
}

export default App
