import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { WeightLog } from '../../types'
import { formatDate } from '../../lib/utils'
import { lbsToKg, kgToLbs } from '../../lib/utils'

interface WeightChartProps {
  logs: WeightLog[]
  unit: 'lbs' | 'kg'
  period: '7d' | '30d' | '3m'
}

export default function WeightChart({ logs, unit, period }: WeightChartProps) {
  const chartData = useMemo(() => {
    if (logs.length === 0) return []

    const now = new Date()
    const cutoffDate = new Date()
    
    switch (period) {
      case '7d':
        cutoffDate.setDate(now.getDate() - 7)
        break
      case '30d':
        cutoffDate.setDate(now.getDate() - 30)
        break
      case '3m':
        cutoffDate.setMonth(now.getMonth() - 3)
        break
    }

    const filteredLogs = logs
      .filter((log) => new Date(log.logged_at) >= cutoffDate)
      .sort((a, b) => new Date(a.logged_at).getTime() - new Date(b.logged_at).getTime())

    return filteredLogs.map((log) => {
      const weight = log.unit === unit ? log.weight : unit === 'kg' ? lbsToKg(log.weight) : kgToLbs(log.weight)
      return {
        date: formatDate(log.logged_at),
        weight: Math.round(weight * 10) / 10,
        fullDate: log.logged_at,
      }
    })
  }, [logs, unit, period])

  if (chartData.length === 0) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">No weight data for this period</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Log your first weight entry to see the chart</p>
      </div>
    )
  }

  return (
    <div className="card">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            label={{ value: `Weight (${unit})`, angle: -90, position: 'insideLeft' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#374151', fontWeight: 'bold' }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="weight" 
            stroke="#7c3aed" 
            strokeWidth={2}
            dot={{ fill: '#7c3aed', r: 4 }}
            name={`Weight (${unit})`}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
