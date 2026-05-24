import { useState } from 'react'
import axios from 'axios';
const token = localStorage.getItem('token');
if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export function useAnalyze() {
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const analyze = async (payload) => {
    const token = localStorage.getItem('token');
    if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setLoading(true); setError(null)
    try {
      const { data } = await axios.post(`${API_BASE}/api/analyze/`, payload)
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Is the backend running?')
    } finally { setLoading(false) }
  }

  return { result, loading, error, analyze, setResult }
}

export function useScrape() {
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const scrape = async (payload) => {
    setLoading(true); setError(null)
    try {
      const { data } = await axios.post(`${API_BASE}/api/scrape/`, payload)
      return data   // { summary, results }
    } catch (err) {
      const msg = err.response?.data?.error || 'Scraping failed.'
      const tip = err.response?.data?.tip   || ''
      setError(`${msg}${tip ? ' ' + tip : ''}`)
      return null
    } finally { setLoading(false) }
  }

  return { loading, error, scrape }
}

export async function fetchHistory(limit = 50) {
  const { data } = await axios.get(`${API_BASE}/api/analyze/history`)
  return data
}

export async function fetchStats() {
  const { data } = await axios.get(`${API_BASE}/api/analyze/history`)
  return data
}