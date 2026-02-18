import { useState, useMemo } from 'react'
import { useSymptomLogs } from '../hooks/useSymptomLogs'
import SymptomLogForm from '../components/symptoms/SymptomLogForm'
import SymptomCalendar from '../components/symptoms/SymptomCalendar'
import { SymptomLog } from '../types'
import { formatDate } from '../lib/utils'

const symptomLabels: Record<string, string> = {
  bloating: 'Bloating',
  fatigue: 'Fatigue',
  acne: 'Acne / Skin Changes',
  hair_changes: 'Hair Loss / Excess Hair Growth',
  mood: 'Mood Swings / Anxiety / Depression',
  cramps: 'Cramps / Pelvic Pain',
  brain_fog: 'Brain Fog',
}

export default function SymptomTracker() {
  const { logs, loading, addLog, updateLog, deleteLog } = useSymptomLogs()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  const handleSubmit = async (log: Omit<SymptomLog, 'id' | 'user_id' | 'created_at'>) => {
    return await addLog(log)
  }

  const dateLogs = useMemo(() => {
    return logs.filter((log) => log.logged_at === selectedDate)
  }, [logs, selectedDate])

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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Symptom Tracker</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Track your symptoms daily to identify patterns and triggers
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">
              Log Symptoms for {formatDate(selectedDate)}
            </h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input-field"
              />
            </div>
            <SymptomLogForm onSubmit={handleSubmit} loggedDate={selectedDate} />
          </div>
        </div>

        <div>
          <SymptomCalendar logs={logs} selectedDate={selectedDate} onDateSelect={setSelectedDate} />
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">
          Symptoms for {formatDate(selectedDate)}
        </h3>
        {dateLogs.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No symptoms logged for this date
          </p>
        ) : (
          <div className="space-y-3">
            {dateLogs.map((log) => {
              const symptomName = symptomLabels[log.symptom_type] || log.symptom_type
              return (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{symptomName}</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <div
                            key={level}
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                              level <= log.severity
                                ? 'bg-lavender-600 text-white'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                            }`}
                          >
                            {level}
                          </div>
                        ))}
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Severity: {log.severity}/5
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        const newSeverity = prompt('Enter new severity (1-5):', log.severity.toString())
                        if (newSeverity) {
                          const severity = parseInt(newSeverity)
                          if (severity >= 1 && severity <= 5) {
                            await updateLog(log.id, { severity })
                          }
                        }
                      }}
                      className="px-3 py-1 text-sm text-lavender-600 dark:text-lavender-400 hover:bg-lavender-50 dark:hover:bg-lavender-900/20 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        if (confirm('Delete this symptom log?')) {
                          await deleteLog(log.id)
                        }
                      }}
                      className="px-3 py-1 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
