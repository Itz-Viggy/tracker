import { useMemo } from 'react'
import { CycleLog } from '../../types'

interface CycleCalendarProps {
  logs: CycleLog[]
  selectedMonth: Date
  onMonthChange: (month: Date) => void
}

export default function CycleCalendar({ logs, selectedMonth, onMonthChange }: CycleCalendarProps) {
  const calendarDays = useMemo(() => {
    const year = selectedMonth.getFullYear()
    const month = selectedMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: Array<{
      date: Date
      dateStr: string
      isCurrentMonth: boolean
      isPeriod: boolean
      isSpotting: boolean
    }> = []

    // Previous month days
    const prevMonth = new Date(year, month - 1, 0)
    const prevMonthDays = prevMonth.getDate()
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthDays - i)
      days.push({
        date,
        dateStr: date.toISOString().split('T')[0],
        isCurrentMonth: false,
        isPeriod: false,
        isSpotting: false,
      })
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      const dateStr = date.toISOString().split('T')[0]
      
      const periodLog = logs.find((log) => {
        const start = new Date(log.period_start)
        const end = log.period_end ? new Date(log.period_end) : start
        const checkDate = new Date(dateStr)
        return checkDate >= start && checkDate <= end
      })

      days.push({
        date,
        dateStr,
        isCurrentMonth: true,
        isPeriod: !!periodLog,
        isSpotting: periodLog?.spotting || false,
      })
    }

    // Next month days to fill the grid
    const remainingDays = 42 - days.length
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month + 1, day)
      days.push({
        date,
        dateStr: date.toISOString().split('T')[0],
        isCurrentMonth: false,
        isPeriod: false,
        isSpotting: false,
      })
    }

    return days
  }, [logs, selectedMonth])

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const goToPreviousMonth = () => {
    const newMonth = new Date(selectedMonth)
    newMonth.setMonth(selectedMonth.getMonth() - 1)
    onMonthChange(newMonth)
  }

  const goToNextMonth = () => {
    const newMonth = new Date(selectedMonth)
    newMonth.setMonth(selectedMonth.getMonth() + 1)
    onMonthChange(newMonth)
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPreviousMonth}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
        >
          ←
        </button>
        <h3 className="text-lg font-semibold">
          {selectedMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h3>
        <button
          onClick={goToNextMonth}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div key={day} className="text-center text-sm font-medium text-gray-600 dark:text-gray-400 py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, index) => (
          <div
            key={index}
            className={`aspect-square p-1 rounded-lg border ${
              day.isCurrentMonth
                ? day.isPeriod
                  ? 'bg-lavender-200 dark:bg-lavender-900/40 border-lavender-400'
                  : day.isSpotting
                  ? 'bg-lavender-100 dark:bg-lavender-900/20 border-lavender-300'
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                : 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 opacity-50'
            }`}
          >
            <div className="text-xs text-center">{day.date.getDate()}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-lavender-200 dark:bg-lavender-900/40 rounded border border-lavender-400"></div>
          <span>Period</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-lavender-100 dark:bg-lavender-900/20 rounded border border-lavender-300"></div>
          <span>Spotting</span>
        </div>
      </div>
    </div>
  )
}
