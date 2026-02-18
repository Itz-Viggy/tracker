import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { FavoriteMeal } from '../types'
import { useAuth } from '../contexts/AuthContext'

export function useFavoriteMeals() {
  const { user } = useAuth()
  const [meals, setMeals] = useState<FavoriteMeal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      fetchMeals()
    }
  }, [user])

  const fetchMeals = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('favorite_meals')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setMeals(data || [])
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addMeal = async (meal: Omit<FavoriteMeal, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return { error: 'Not authenticated' }

    try {
      const { data, error } = await supabase
        .from('favorite_meals')
        .insert({
          ...meal,
          user_id: user.id,
        })
        .select()
        .single()

      if (error) throw error
      setMeals([data, ...meals])
      return { data, error: null }
    } catch (err: any) {
      return { data: null, error: err.message }
    }
  }

  const deleteMeal = async (id: string) => {
    if (!user) return { error: 'Not authenticated' }

    try {
      const { error } = await supabase
        .from('favorite_meals')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error
      setMeals(meals.filter((meal) => meal.id !== id))
      return { error: null }
    } catch (err: any) {
      return { error: err.message }
    }
  }

  return {
    meals,
    loading,
    error,
    addMeal,
    deleteMeal,
    refetch: fetchMeals,
  }
}
