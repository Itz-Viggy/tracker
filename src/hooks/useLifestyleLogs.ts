import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { LifestyleLog } from '../types'
import { useAuth } from '../contexts/AuthContext'

export function useLifestyleLogs() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<LifestyleLog[]>([])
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
        .from('lifestyle_logs')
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

  const addOrUpdateLog = async (log: Omit<LifestyleLog, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return { error: 'Not authenticated' }

    try {
      // Check if log exists for this date
      const { data: existing } = await supabase
        .from('lifestyle_logs')
        .select('id')
        .eq('user_id', user.id)
        .eq('logged_at', log.logged_at)
        .single()

      if (existing) {
        // Update existing
        const { data, error } = await supabase
          .from('lifestyle_logs')
          .update(log)
          .eq('id', existing.id)
          .eq('user_id', user.id)
          .select()
          .single()

        if (error) throw error
        setLogs(logs.map((l) => (l.id === existing.id ? data : l)))
        return { data, error: null }
      } else {
        // Insert new
        const { data, error } = await supabase
          .from('lifestyle_logs')
          .insert({
            ...log,
            user_id: user.id,
          })
          .select()
          .single()

        if (error) throw error
        setLogs([data, ...logs])
        return { data, error: null }
      }
    } catch (err: any) {
      return { data: null, error: err.message }
    }
  }

  const deleteLog = async (id: string) => {
    if (!user) return { error: 'Not authenticated' }

    try {
      const { error } = await supabase
        .from('lifestyle_logs')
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
    addOrUpdateLog,
    deleteLog,
    refetch: fetchLogs,
  }
}
