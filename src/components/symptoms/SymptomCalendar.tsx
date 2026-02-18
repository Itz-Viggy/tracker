import { useMemo } from 'react'
import { SymptomLog } from '../../types'

interface SymptomCalendarProps {
  logs: SymptomLog[]
  selectedDate: string
  onDateSelect: (date: string) => void
}

export default function SymptomCalendar({ logs, selectedDate, onDateSelect }: SymptomCalendarProps) {
  const calendarData = useMemo(() => {
    const today = new Date()
    const startDate = new Date(today)
    startDate.setDate(today.getDate() - 13) // Show 2 weeks

    const days: Array<{ date: Date; dateStr: string; logs: SymptomLog[] }> = []
    for (let i = 0; i < 14; i++) {
      const date = new Date(startDate)
      date.setDate(startDate.getDate() + i)
      const dateStr = date.toISOString().split('T')[0]
      const dayLogs = logs.filter((log) => log.logged_at === dateStr)
      days.push({ date, dateStr, logs: dayLogs })
    }

    return days
  }, [logs])

  const getSeverityColor = (severity: number): string => {
    if (severity <= 2) return 'bg-green-100 dark:bg-green-900/30'
    if (severity === 3) return 'bg-yellow-100 dark:bg-yellow-900/30'
    return 'bg-red-100 dark:bg-red-900/30'
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Symptom Calendar (Last 14 Days)</h3>
      <div className="grid grid-cols-7 gap-2">
        {calendarData.map((day) => {
          const isSelected = day.dateStr === selectedDate
          const maxSeverity = day.logs.length > 0
            ? Math.max(...day.logs.map((log) => log.severity))
            : 0

          return (
            <button
              key={day.dateStr}
              onClick={() => onDateSelect(day.dateStr)}
              className={`p-2 rounded-lg border-2 transition-colors ${
                isSelected
                  ? 'border-lavender-600 dark:border-lavender-400 bg-lavender-50 dark:bg-lavender-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              } ${maxSeverity > 0 ? getSeverityColor(maxSeverity) : 'bg-gray-50 dark:bg-gray-800'}`}
            >
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                {day.date.getDate()}
              </div>
              {maxSeverity > 0 && (
                <div className="text-xs font-semibold">
                  {day.logs.length} {day.logs.length === 1 ? 'symptom' : 'symptoms'}
                </div>
              )}
            </button>
          )
        })}
      </div>
      <div className="mt-4 flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-green-100 dark:bg-green-900/30 rounded"></div>
          <span>Mild (1-2)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-yellow-100 dark:bg-yellow-900/30 rounded"></div>
          <span>Moderate (3)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-red-100 dark:bg-red-900/30 rounded"></div>
          <span>Severe (4-5)</span>
        </div>
      </div>
    </div>
  )
}
