import { useMemo } from 'react'
import { CycleLog } from '../../types'

interface CycleStatsProps {
  logs: CycleLog[]
}

export default function CycleStats({ logs }: CycleStatsProps) {
  const stats = useMemo(() => {
    if (logs.length === 0) {
      return {
        averageCycleLength: null,
        shortestCycle: null,
        longestCycle: null,
        irregularityFlag: false,
        cycleCount: 0,
      }
    }

    const cycles: number[] = []
    const sortedLogs = [...logs].sort(
      (a, b) => new Date(a.period_start).getTime() - new Date(b.period_start).getTime()
    )

    for (let i = 1; i < sortedLogs.length; i++) {
      const prevStart = new Date(sortedLogs[i - 1].period_start)
      const currStart = new Date(sortedLogs[i].period_start)
      const cycleLength = Math.round(
        (currStart.getTime() - prevStart.getTime()) / (1000 * 60 * 60 * 24)
      )
      cycles.push(cycleLength)
    }

    if (cycles.length === 0) {
      return {
        averageCycleLength: null,
        shortestCycle: null,
        longestCycle: null,
        irregularityFlag: false,
        cycleCount: 0,
      }
    }

    const averageCycleLength =
      Math.round(cycles.reduce((sum, len) => sum + len, 0) / cycles.length)
    const shortestCycle = Math.min(...cycles)
    const longestCycle = Math.max(...cycles)
    const irregularityFlag = longestCycle - shortestCycle > 7 // Flag if variation > 7 days

    return {
      averageCycleLength,
      shortestCycle,
      longestCycle,
      irregularityFlag,
      cycleCount: cycles.length,
    }
  }, [logs])

  if (logs.length === 0) {
    return (
      <div className="card text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">No cycle data yet</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Log your periods to see cycle statistics
        </p>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Cycle Statistics</h3>
      <div className="space-y-4">
        {stats.averageCycleLength && (
          <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Average Cycle Length</p>
            <p className="text-2xl font-bold">{stats.averageCycleLength} days</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          {stats.shortestCycle && (
            <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">Shortest Cycle</p>
              <p className="text-xl font-bold">{stats.shortestCycle} days</p>
            </div>
          )}
          {stats.longestCycle && (
            <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">Longest Cycle</p>
              <p className="text-xl font-bold">{stats.longestCycle} days</p>
            </div>
          )}
        </div>
        {stats.irregularityFlag && (
          <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
              ⚠️ Irregular cycles detected
            </p>
            <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
              Cycle length varies by more than 7 days. Consider discussing with your healthcare provider.
            </p>
          </div>
        )}
        <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Based on {stats.cycleCount} {stats.cycleCount === 1 ? 'cycle' : 'cycles'}
          </p>
        </div>
      </div>
    </div>
  )
}
