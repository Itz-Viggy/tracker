import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { SymptomLog } from '../types'
import { useAuth } from '../contexts/AuthContext'

export function useSymptomLogs() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<SymptomLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      fetchLogs()
    }
  }, [user])

  const fetchLogs = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('symptom_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('logged_at', { ascending: false })

      if (error) throw error
      setLogs(data || [])
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addLog = async (log: Omit<SymptomLog, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return { error: 'Not authenticated' }

    try {
      const { data, error } = await supabase
        .from('symptom_logs')
        .insert({
          ...log,
          user_id: user.id,
        })
        .select()
        .single()

      if (error) throw error
      setLogs([data, ...logs])
      return { data, error: null }
    } catch (err: any) {
      return { data: null, error: err.message }
    }
  }

  const updateLog = async (id: string, updates: Partial<SymptomLog>) => {
    if (!user) return { error: 'Not authenticated' }

    try {
      const { data, error } = await supabase
        .from('symptom_logs')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) throw error
      setLogs(logs.map((log) => (log.id === id ? data : log)))
      return { data, error: null }
    } catch (err: any) {
      return { data: null, error: err.message }
    }
  }

  const deleteLog = async (id: string) => {
    if (!user) return { error: 'Not authenticated' }

    try {
      const { error } = await supabase
        .from('symptom_logs')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error
      setLogs(logs.filter((log) => log.id !== id))
      return { error: null }
    } catch (err: any) {
      return { error: err.message }
    }
  }

  return {
    logs,
    loading,
    error,
    addLog,
    updateLog,
    deleteLog,
    refetch: fetchLogs,
  }
}
