import { useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { FoodLog, FoodCategory } from '../../types'
import FoodCategoryBadge from './FoodCategoryBadge'

interface WeeklySummaryProps {
  logs: FoodLog[]
}

const COLORS = {
  blood_sugar_friendly: '#10b981', // green
  moderate: '#f59e0b', // yellow
  inflammatory: '#ef4444', // red
}

export default function WeeklySummary({ logs }: WeeklySummaryProps) {
  const summary = useMemo(() => {
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const weekLogs = logs.filter(
      (log) => new Date(log.logged_at) >= weekAgo
    )

    const counts: Record<FoodCategory, number> = {
      blood_sugar_friendly: 0,
      moderate: 0,
      inflammatory: 0,
    }

    weekLogs.forEach((log) => {
      counts[log.category]++
    })

    const total = weekLogs.length
    const percentages: Record<FoodCategory, number> = {
      blood_sugar_friendly: total > 0 ? (counts.blood_sugar_friendly / total) * 100 : 0,
      moderate: total > 0 ? (counts.moderate / total) * 100 : 0,
      inflammatory: total > 0 ? (counts.inflammatory / total) * 100 : 0,
    }

    return {
      counts,
      percentages,
      total,
      chartData: [
        {
          name: 'Blood Sugar Friendly',
          value: counts.blood_sugar_friendly,
          percentage: percentages.blood_sugar_friendly,
        },
        {
          name: 'Moderate',
          value: counts.moderate,
          percentage: percentages.moderate,
        },
        {
          name: 'Inflammatory / High GI',
          value: counts.inflammatory,
          percentage: percentages.inflammatory,
        },
      ].filter((item) => item.value > 0),
    }
  }, [logs])

  if (summary.total === 0) {
    return (
      <div className="card text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">No meals logged this week</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Log meals to see your weekly breakdown</p>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Weekly Summary (Last 7 Days)</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={summary.chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {summary.chartData.map((entry, index) => {
                  const category = entry.name.toLowerCase().includes('blood')
                    ? 'blood_sugar_friendly'
                    : entry.name.toLowerCase().includes('moderate')
                    ? 'moderate'
                    : 'inflammatory'
                  return (
                    <Cell key={`cell-${index}`} fill={COLORS[category]} />
                  )
                })}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <FoodCategoryBadge category="blood_sugar_friendly" size="sm" />
            <span className="font-semibold">{summary.counts.blood_sugar_friendly} meals</span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {summary.percentages.blood_sugar_friendly.toFixed(1)}%
            </span>
          </div>
          <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <FoodCategoryBadge category="moderate" size="sm" />
            <span className="font-semibold">{summary.counts.moderate} meals</span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {summary.percentages.moderate.toFixed(1)}%
            </span>
          </div>
          <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <FoodCategoryBadge category="inflammatory" size="sm" />
            <span className="font-semibold">{summary.counts.inflammatory} meals</span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {summary.percentages.inflammatory.toFixed(1)}%
            </span>
          </div>
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Total meals: <span className="font-semibold">{summary.total}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
