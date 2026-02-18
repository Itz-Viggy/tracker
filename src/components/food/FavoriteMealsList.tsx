import { FavoriteMeal, FoodCategory } from '../../types'
import FoodCategoryBadge from './FoodCategoryBadge'

interface FavoriteMealsListProps {
  meals: FavoriteMeal[]
  onSelect: (meal: FavoriteMeal) => void
  onDelete: (id: string) => Promise<{ error: any }>
}

export default function FavoriteMealsList({ meals, onSelect, onDelete }: FavoriteMealsListProps) {
  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Remove this meal from favorites?')) return
    await onDelete(id)
  }

  if (meals.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-2">Favorite Meals</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No favorite meals yet. Save meals as favorites for quick logging.
        </p>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Favorite Meals</h3>
      <div className="space-y-2">
        {meals.map((meal) => (
          <div
            key={meal.id}
            onClick={() => onSelect(meal)}
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium">{meal.meal_name}</span>
                <FoodCategoryBadge category={meal.category as FoodCategory} size="sm" />
              </div>
              {meal.notes && (
                <p className="text-sm text-gray-600 dark:text-gray-400">{meal.notes}</p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={(e) => handleDelete(meal.id, e)}
                className="px-2 py-1 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                title="Remove from favorites"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
