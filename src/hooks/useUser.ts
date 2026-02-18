import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { User } from '../types'
import { useAuth } from '../contexts/AuthContext'

export function useUser() {
  const { user: authUser } = useAuth()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (authUser) {
      fetchUser()
    } else {
      setUser(null)
      setLoading(false)
    }
  }, [authUser])

  const fetchUser = async () => {
    if (!authUser) return

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single()

      if (error) throw error
      setUser(data)
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const updateUser = async (updates: Partial<User>) => {
    if (!authUser) return { error: 'Not authenticated' }

    try {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', authUser.id)
        .select()
        .single()

      if (error) throw error
      setUser(data)
      return { data, error: null }
    } catch (err: any) {
      return { data: null, error: err.message }
    }
  }

  return {
    user,
    loading,
    error,
    updateUser,
    refetch: fetchUser,
  }
}
