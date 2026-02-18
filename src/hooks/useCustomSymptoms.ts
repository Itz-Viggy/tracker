import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { CustomSymptom } from '../types'
import { useAuth } from '../contexts/AuthContext'

export function useCustomSymptoms() {
  const { user } = useAuth()
  const [symptoms, setSymptoms] = useState<CustomSymptom[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      fetchSymptoms()
    }
  }, [user])

  const fetchSymptoms = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('custom_symptoms')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setSymptoms(data || [])
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addSymptom = async (name: string) => {
    if (!user) return { error: 'Not authenticated' }

    try {
      const { data, error } = await supabase
        .from('custom_symptoms')
        .insert({
          name: name.trim(),
          user_id: user.id,
        })
        .select()
        .single()

      if (error) throw error
      setSymptoms([data, ...symptoms])
      return { data, error: null }
    } catch (err: any) {
      return { data: null, error: err.message }
    }
  }

  const deleteSymptom = async (id: string) => {
    if (!user) return { error: 'Not authenticated' }

    try {
      const { error } = await supabase
        .from('custom_symptoms')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error
      setSymptoms(symptoms.filter((symptom) => symptom.id !== id))
      return { error: null }
    } catch (err: any) {
      return { error: err.message }
    }
  }

  return {
    symptoms,
    loading,
    error,
    addSymptom,
    deleteSymptom,
    refetch: fetchSymptoms,
  }
}
