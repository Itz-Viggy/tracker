import { useState } from 'react'
import { useFoodLogs } from '../hooks/useFoodLogs'
import { useFavoriteMeals } from '../hooks/useFavoriteMeals'
import FoodLogForm from '../components/food/FoodLogForm'
import WeeklySummary from '../components/food/WeeklySummary'
import FavoriteMealsList from '../components/food/FavoriteMealsList'
import FoodCategoryBadge from '../components/food/FoodCategoryBadge'
import { FoodLog, FavoriteMeal, FoodCategory } from '../types'
import { formatDateTime } from '../lib/utils'

export default function FoodJournal() {
  const { logs, loading, addLog, updateLog, deleteLog } = useFoodLogs()
  const { meals: favoriteMeals, addMeal, deleteMeal } = useFavoriteMeals()
  const [editingLog, setEditingLog] = useState<FoodLog | null>(null)

  const handleSubmit = async (log: Omit<FoodLog, 'id' | 'user_id' | 'created_at'>) => {
    if (editingLog) {
      const result = await updateLog(editingLog.id, log)
      if (!result.error) {
        setEditingLog(null)
      }
      return result
    } else {
      const result = await addLog(log)
      return result
    }
  }

  const handleFavoriteSelect = async (meal: FavoriteMeal) => {
    await addLog({
      meal_name: meal.meal_name,
      category: meal.category as FoodCategory,
      notes: meal.notes,
      logged_at: new Date().toISOString(),
    })
  }

  const handleSaveAsFavorite = async (log: FoodLog) => {
    await addMeal({
      meal_name: log.meal_name,
      category: log.category,
      notes: log.notes,
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lavender-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Food Journal</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Track your meals and identify patterns with PCOS-aware food categories
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">
              {editingLog ? 'Edit Meal Entry' : 'Log Meal'}
            </h2>
            <FoodLogForm
              onSubmit={handleSubmit}
              onCancel={editingLog ? () => setEditingLog(null) : undefined}
              initialData={editingLog || undefined}
              favoriteMeals={favoriteMeals}
            />
          </div>
        </div>

        <div className="space-y-6">
          <WeeklySummary logs={logs} />
          <FavoriteMealsList
            meals={favoriteMeals}
            onSelect={handleFavoriteSelect}
            onDelete={deleteMeal}
          />
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Recent Meals</h3>
        {logs.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No meals logged yet. Start tracking your meals!
          </p>
        ) : (
          <div className="space-y-3">
            {logs.slice(0, 10).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{log.meal_name}</span>
                    <FoodCategoryBadge category={log.category} size="sm" />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {formatDateTime(log.logged_at)}
                  </p>
                  {log.notes && (
                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">{log.notes}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingLog(log)}
                    className="px-3 py-1 text-sm text-lavender-600 dark:text-lavender-400 hover:bg-lavender-50 dark:hover:bg-lavender-900/20 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleSaveAsFavorite(log)}
                    className="px-3 py-1 text-sm text-sage-600 dark:text-sage-400 hover:bg-sage-50 dark:hover:bg-sage-900/20 rounded"
                    title="Save as favorite"
                  >
                    ⭐
                  </button>
                  <button
                    onClick={async () => {
                      if (confirm('Delete this meal entry?')) {
                        await deleteLog(log.id)
                      }
                    }}
                    className="px-3 py-1 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
