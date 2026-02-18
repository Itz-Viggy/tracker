import { useState } from 'react'
import { useWeightLogs } from '../hooks/useWeightLogs'
import { useUser } from '../hooks/useUser'
import WeightLogForm from '../components/weight/WeightLogForm'
import WeightChart from '../components/weight/WeightChart'
import WeightList from '../components/weight/WeightList'
import { WeightLog } from '../types'

export default function WeightTracker() {
  const { logs, loading, addLog, updateLog, deleteLog } = useWeightLogs()
  const { user } = useUser()
  const [editingLog, setEditingLog] = useState<WeightLog | null>(null)
  const [period, setPeriod] = useState<'7d' | '30d' | '3m'>('30d')

  const preferredUnit = user?.preferred_unit || 'lbs'

  const handleSubmit = async (log: Omit<WeightLog, 'id' | 'user_id' | 'created_at'>) => {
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Weight Tracker</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Track your weight over time to identify patterns
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">
              {editingLog ? 'Edit Weight Entry' : 'Log Weight'}
            </h2>
            <WeightLogForm
              onSubmit={handleSubmit}
              onCancel={editingLog ? () => setEditingLog(null) : undefined}
              initialData={editingLog || undefined}
              preferredUnit={preferredUnit}
            />
          </div>
        </div>

        <div>
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Weight Chart</h2>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as '7d' | '30d' | '3m')}
                className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
              >
                <option value="7d">7 days</option>
                <option value="30d">30 days</option>
                <option value="3m">3 months</option>
              </select>
            </div>
            <WeightChart logs={logs} unit={preferredUnit} period={period} />
          </div>
        </div>
      </div>

      <WeightList
        logs={logs}
        unit={preferredUnit}
        onEdit={setEditingLog}
        onDelete={deleteLog}
      />
    </div>
  )
}
