import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useWeightLogs } from '../hooks/useWeightLogs'
import { useFoodLogs } from '../hooks/useFoodLogs'
import { useSymptomLogs } from '../hooks/useSymptomLogs'
import { formatDate } from '../lib/utils'

/** Today's date in the user's timezone (YYYY-MM-DD) for day-based comparisons. */
function getLocalDateString(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Parse YYYY-MM-DD as midnight in the user's local timezone. */
function parseLocalDate(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export default function Dashboard() {
  const { logs: weightLogs } = useWeightLogs()
  const { logs: foodLogs } = useFoodLogs()
  const { logs: symptomLogs } = useSymptomLogs()

  const todayLocal = useMemo(() => getLocalDateString(new Date()), [])

  const todayStats = useMemo(() => {
    const todayWeight = weightLogs.find(
      (log) => getLocalDateString(new Date(log.logged_at)) === todayLocal
    )
    const todayFood = foodLogs.filter(
      (log) => getLocalDateString(new Date(log.logged_at)) === todayLocal
    )
    const todaySymptoms = symptomLogs.filter((log) => log.logged_at === todayLocal)

    return {
      weight: todayWeight,
      foodCount: todayFood.length,
      symptomCount: todaySymptoms.length,
    }
  }, [weightLogs, foodLogs, symptomLogs, todayLocal])

  const streak = useMemo(() => {
    const dates = new Set<string>()
    weightLogs.forEach((log) => {
      dates.add(getLocalDateString(new Date(log.logged_at)))
    })
    foodLogs.forEach((log) => {
      dates.add(getLocalDateString(new Date(log.logged_at)))
    })
    symptomLogs.forEach((log) => {
      dates.add(log.logged_at)
    })

    const sortedDates = Array.from(dates).sort().reverse()
    let currentStreak = 0
    let checkDate = parseLocalDate(todayLocal)

    for (const dateStr of sortedDates) {
      const date = parseLocalDate(dateStr)
      const diffDays = Math.floor((checkDate.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
      
      if (diffDays === 0 || diffDays === 1) {
        currentStreak++
        checkDate = date
      } else {
        break
      }
    }

    return currentStreak
  }, [weightLogs, foodLogs, symptomLogs, todayLocal])

  const recentActivity = useMemo(() => {
    const activities: Array<{
      type: 'weight' | 'food' | 'symptom'
      title: string
      time: string
      link: string
    }> = []

    weightLogs.slice(0, 3).forEach((log) => {
      activities.push({
        type: 'weight',
        title: `Weight: ${log.weight} ${log.unit}`,
        time: log.logged_at,
        link: '/weight',
      })
    })

    foodLogs.slice(0, 3).forEach((log) => {
      activities.push({
        type: 'food',
        title: log.meal_name,
        time: log.logged_at,
        link: '/food',
      })
    })

    symptomLogs.slice(0, 3).forEach((log) => {
      activities.push({
        type: 'symptom',
        title: `${log.symptom_type} (${log.severity}/5)`,
        time: log.logged_at,
        link: '/symptoms',
      })
    })

    return activities
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 5)
  }, [weightLogs, foodLogs, symptomLogs])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Welcome back! 👋
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Here's your overview for {formatDate(new Date())}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Today's Weight</p>
              <p className="text-2xl font-bold mt-1">
                {todayStats.weight
                  ? `${todayStats.weight.weight} ${todayStats.weight.unit}`
                  : 'Not logged'}
              </p>
            </div>
            <div className="text-4xl">⚖️</div>
          </div>
          <Link
            to="/weight"
            className="mt-4 inline-block text-sm text-lavender-600 dark:text-lavender-400 hover:underline"
          >
            {todayStats.weight ? 'Update weight' : 'Log weight →'}
          </Link>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Meals Logged</p>
              <p className="text-2xl font-bold mt-1">{todayStats.foodCount}</p>
            </div>
            <div className="text-4xl">🍽️</div>
          </div>
          <Link
            to="/food"
            className="mt-4 inline-block text-sm text-lavender-600 dark:text-lavender-400 hover:underline"
          >
            {todayStats.foodCount > 0 ? 'View meals →' : 'Log meal →'}
          </Link>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Symptoms Logged</p>
              <p className="text-2xl font-bold mt-1">{todayStats.symptomCount}</p>
            </div>
            <div className="text-4xl">💊</div>
          </div>
          <Link
            to="/symptoms"
            className="mt-4 inline-block text-sm text-lavender-600 dark:text-lavender-400 hover:underline"
          >
            {todayStats.symptomCount > 0 ? 'View symptoms →' : 'Log symptoms →'}
          </Link>
        </div>
      </div>

      {/* Streak Counter */}
      <div className="card bg-gradient-to-r from-lavender-500 to-sage-500 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90">Current Streak</p>
            <p className="text-4xl font-bold mt-2">{streak} days</p>
            <p className="text-sm opacity-75 mt-2">Keep up the great work! 💜</p>
          </div>
          <div className="text-6xl">🔥</div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
        {recentActivity.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No recent activity. Start logging to see your activity here!
          </p>
        ) : (
          <div className="space-y-3">
            {recentActivity.map((activity, index) => {
              const icons = {
                weight: '⚖️',
                food: '🍽️',
                symptom: '💊',
              }
              return (
                <Link
                  key={index}
                  to={activity.link}
                  className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <span className="text-2xl">{icons[activity.type]}</span>
                  <div className="flex-1">
                    <p className="font-medium">{activity.title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatDate(activity.time)}
                    </p>
                  </div>
                  <span className="text-gray-400">→</span>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          to="/weight"
          className="card hover:shadow-lg transition-shadow text-center"
        >
          <div className="text-3xl mb-2">⚖️</div>
          <p className="font-medium">Weight</p>
        </Link>
        <Link
          to="/food"
          className="card hover:shadow-lg transition-shadow text-center"
        >
          <div className="text-3xl mb-2">🍽️</div>
          <p className="font-medium">Food</p>
        </Link>
        <Link
          to="/symptoms"
          className="card hover:shadow-lg transition-shadow text-center"
        >
          <div className="text-3xl mb-2">💊</div>
          <p className="font-medium">Symptoms</p>
        </Link>
        <Link
          to="/insights"
          className="card hover:shadow-lg transition-shadow text-center"
        >
          <div className="text-3xl mb-2">📈</div>
          <p className="font-medium">Insights</p>
        </Link>
      </div>
    </div>
  )
}
