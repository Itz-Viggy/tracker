import { useState } from 'react'
import { FoodLog, FoodCategory } from '../../types'
import FoodCategoryBadge from './FoodCategoryBadge'

interface FoodLogFormProps {
  onSubmit: (log: Omit<FoodLog, 'id' | 'user_id' | 'created_at'>) => Promise<{ error: any }>
  onCancel?: () => void
  initialData?: FoodLog
  favoriteMeals?: Array<{ id: string; meal_name: string; category: FoodCategory; notes?: string }>
  onSelectFavorite?: (meal: { meal_name: string; category: FoodCategory; notes?: string }) => void
}

export default function FoodLogForm({
  onSubmit,
  onCancel,
  initialData,
  favoriteMeals = [],
  onSelectFavorite,
}: FoodLogFormProps) {
  const [mealName, setMealName] = useState(initialData?.meal_name || '')
  const [category, setCategory] = useState<FoodCategory>(
    initialData?.category || 'blood_sugar_friendly'
  )
  const [notes, setNotes] = useState(initialData?.notes || '')
  const [loggedAt, setLoggedAt] = useState(
    initialData?.logged_at
      ? new Date(initialData.logged_at).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16)
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!mealName.trim()) {
      setError('Please enter a meal name')
      return
    }

    setLoading(true)
    const result = await onSubmit({
      meal_name: mealName.trim(),
      category,
      notes: notes.trim() || undefined,
      logged_at: new Date(loggedAt).toISOString(),
    })

    if (result.error) {
      setError(result.error.message || 'Failed to save food log')
      setLoading(false)
    } else {
      // Reset form if not editing
      if (!initialData) {
        setMealName('')
        setNotes('')
        setCategory('blood_sugar_friendly')
        setLoggedAt(new Date().toISOString().slice(0, 16))
      }
      setLoading(false)
    }
  }

  const handleFavoriteSelect = (meal: { meal_name: string; category: FoodCategory; notes?: string }) => {
    setMealName(meal.meal_name)
    setCategory(meal.category)
    setNotes(meal.notes || '')
    if (onSelectFavorite) {
      onSelectFavorite(meal)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-300 rounded-lg">
          {error}
        </div>
      )}

      {favoriteMeals.length > 0 && !initialData && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Quick Select from Favorites
          </label>
          <div className="flex flex-wrap gap-2">
            {favoriteMeals.slice(0, 5).map((meal) => (
              <button
                key={meal.id}
                type="button"
                onClick={() => handleFavoriteSelect(meal)}
                className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                {meal.meal_name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="mealName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Meal Name
        </label>
        <input
          id="mealName"
          type="text"
          required
          value={mealName}
          onChange={(e) => setMealName(e.target.value)}
          className="input-field"
          placeholder="e.g., Grilled salmon with vegetables"
        />
      </div>

      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value as FoodCategory)}
          className="input-field"
        >
          <option value="blood_sugar_friendly">🟢 Blood Sugar Friendly</option>
          <option value="moderate">🟡 Moderate</option>
          <option value="inflammatory">🔴 Inflammatory / High GI</option>
        </select>
        <div className="mt-2">
          <FoodCategoryBadge category={category} />
        </div>
      </div>

      <div>
        <label htmlFor="loggedAt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Date & Time
        </label>
        <input
          id="loggedAt"
          type="datetime-local"
          required
          value={loggedAt}
          onChange={(e) => setLoggedAt(e.target.value)}
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Notes (optional)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="input-field"
          rows={3}
          placeholder="Any additional notes about this meal..."
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Saving...' : initialData ? 'Update' : 'Log Meal'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
