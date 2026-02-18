import { FoodCategory } from '../../types'

interface FoodCategoryBadgeProps {
  category: FoodCategory
  size?: 'sm' | 'md' | 'lg'
}

const categoryConfig = {
  blood_sugar_friendly: {
    emoji: '🟢',
    label: 'Blood Sugar Friendly',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    textColor: 'text-green-800 dark:text-green-300',
  },
  moderate: {
    emoji: '🟡',
    label: 'Moderate',
    bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
    textColor: 'text-yellow-800 dark:text-yellow-300',
  },
  inflammatory: {
    emoji: '🔴',
    label: 'Inflammatory / High GI',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    textColor: 'text-red-800 dark:text-red-300',
  },
}

export default function FoodCategoryBadge({ category, size = 'md' }: FoodCategoryBadgeProps) {
  const config = categoryConfig[category]
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${config.bgColor} ${config.textColor} ${sizeClasses[size]}`}
    >
      <span>{config.emoji}</span>
      <span>{config.label}</span>
    </span>
  )
}
