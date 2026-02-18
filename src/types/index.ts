export interface User {
  id: string
  preferred_unit: 'lbs' | 'kg'
  show_bmi: boolean
  created_at: string
  updated_at: string
}

export interface WeightLog {
  id: string
  user_id: string
  weight: number
  unit: 'lbs' | 'kg'
  notes?: string
  logged_at: string
  created_at: string
}

export interface FoodLog {
  id: string
  user_id: string
  meal_name: string
  category: 'blood_sugar_friendly' | 'moderate' | 'inflammatory'
  notes?: string
  logged_at: string
  created_at: string
}

export interface FavoriteMeal {
  id: string
  user_id: string
  meal_name: string
  category: 'blood_sugar_friendly' | 'moderate' | 'inflammatory'
  notes?: string
  created_at: string
}

export interface SymptomLog {
  id: string
  user_id: string
  symptom_type: string
  severity: number // 1-5
  logged_at: string
  created_at: string
}

export interface CustomSymptom {
  id: string
  user_id: string
  name: string
  created_at: string
}

export interface CycleLog {
  id: string
  user_id: string
  period_start: string
  period_end?: string
  spotting: boolean
  ovulation_date?: string
  created_at: string
}

export interface LifestyleLog {
  id: string
  user_id: string
  logged_at: string
  sleep_hours?: number
  sleep_quality?: number // 1-5
  exercise_type?: string
  exercise_duration?: number // minutes
  exercise_intensity?: 'low' | 'medium' | 'high'
  stress_level?: number // 1-5
  stress_note?: string
  water_intake_ml?: number
  created_at: string
}

export type FoodCategory = 'blood_sugar_friendly' | 'moderate' | 'inflammatory'

export const PREDEFINED_SYMPTOMS = [
  'bloating',
  'fatigue',
  'acne',
  'hair_changes',
  'mood',
  'cramps',
  'brain_fog',
] as const

export type PredefinedSymptom = typeof PREDEFINED_SYMPTOMS[number]
