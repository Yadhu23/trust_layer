/**
 * api.js – Axios wrapper for all TrustLayer API calls.
 * All requests go through Vite's proxy (/api → http://localhost:8000).
 */
import axios from 'axios'

const API = axios.create({
    baseURL: '/api',
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
})

/** Health check */
export const healthCheck = () => API.get('/')

/** Submit a single data point */
export const submitData = (sourceId, value, timestamp) =>
    API.post('/submit-data', { source_id: sourceId, value, timestamp })

/** Get current trust state for all sources */
export const getStatus = () => API.get('/status')

/** Reset all in-memory engine state */
export const resetEngine = () => API.post('/reset')

/** Upload CSV file and get trust pipeline results */
export const uploadCsv = (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return API.post('/upload-csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
    })
}

/** Fetch live BTC price with simulated source values */
export const getBtcPrice = () => API.get('/btc-price')

/** Process a single tick of source data through the engine */
export const processTick = (values, tick) =>
    API.post('/process-tick', { values, tick })

export default API
