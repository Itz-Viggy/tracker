import { useState } from 'react'
import { useCycleLogs } from '../hooks/useCycleLogs'
import CycleCalendar from '../components/cycle/CycleCalendar'
import PeriodLogForm from '../components/cycle/PeriodLogForm'
import CycleStats from '../components/cycle/CycleStats'
import { CycleLog } from '../types'
import { formatDate } from '../lib/utils'

export default function CycleTracker() {
  const { logs, loading, addLog, updateLog, deleteLog } = useCycleLogs()
  const [editingLog, setEditingLog] = useState<CycleLog | null>(null)
  const [selectedMonth, setSelectedMonth] = useState(new Date())

  const handleSubmit = async (log: Omit<CycleLog, 'id' | 'user_id' | 'created_at'>) => {
    if (editingLog) {
      const result = await updateLog(editingLog.id, log)
      if (!result.error) {
        setEditingLog(null)
      }
      return result
    } else {
      return await addLog(log)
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Cycle Tracker</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Track your menstrual cycle to identify patterns and irregularities
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">
              {editingLog ? 'Edit Period Entry' : 'Log Period'}
            </h2>
            <PeriodLogForm
              onSubmit={handleSubmit}
              onCancel={editingLog ? () => setEditingLog(null) : undefined}
              initialData={editingLog || undefined}
            />
          </div>
        </div>

        <div>
          <CycleStats logs={logs} />
        </div>
      </div>

      <CycleCalendar
        logs={logs}
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
      />

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Period History</h3>
        {logs.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No period entries yet. Start tracking your cycle!
          </p>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {formatDate(log.period_start)}
                      {log.period_end && ` - ${formatDate(log.period_end)}`}
                    </span>
                    {log.spotting && (
                      <span className="text-xs px-2 py-0.5 bg-lavender-100 dark:bg-lavender-900/30 rounded-full">
                        Spotting
                      </span>
                    )}
                    {log.ovulation_date && (
                      <span className="text-xs px-2 py-0.5 bg-sage-100 dark:bg-sage-900/30 rounded-full">
                        Ovulation: {formatDate(log.ovulation_date)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingLog(log)}
                    className="px-3 py-1 text-sm text-lavender-600 dark:text-lavender-400 hover:bg-lavender-50 dark:hover:bg-lavender-900/20 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={async () => {
                      if (confirm('Delete this period entry?')) {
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
