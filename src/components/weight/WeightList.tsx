import { useState } from 'react'
import { WeightLog } from '../../types'
import { formatDateTime, lbsToKg, kgToLbs } from '../../lib/utils'

interface WeightListProps {
  logs: WeightLog[]
  unit: 'lbs' | 'kg'
  onEdit: (log: WeightLog) => void
  onDelete: (id: string) => Promise<{ error: any }>
}

export default function WeightList({ logs, unit, onEdit, onDelete }: WeightListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this weight entry?')) return

    setDeletingId(id)
    const result = await onDelete(id)
    if (result.error) {
      alert('Failed to delete: ' + result.error)
    }
    setDeletingId(null)
  }

  const convertWeight = (log: WeightLog): number => {
    return log.unit === unit ? log.weight : unit === 'kg' ? lbsToKg(log.weight) : kgToLbs(log.weight)
  }

  if (logs.length === 0) {
    return (
      <div className="card text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">No weight entries yet</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Start tracking your weight to see entries here</p>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Recent Entries</h3>
      <div className="space-y-3">
        {logs.map((log) => (
          <div
            key={log.id}
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-lg">
                  {Math.round(convertWeight(log) * 10) / 10} {unit}
                </span>
                {log.unit !== unit && (
                  <span className="text-xs text-gray-500">
                    ({log.weight} {log.unit})
                  </span>
                )}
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
                onClick={() => onEdit(log)}
                className="px-3 py-1 text-sm text-lavender-600 dark:text-lavender-400 hover:bg-lavender-50 dark:hover:bg-lavender-900/20 rounded"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(log.id)}
                disabled={deletingId === log.id}
                className="px-3 py-1 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded disabled:opacity-50"
              >
                {deletingId === log.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
