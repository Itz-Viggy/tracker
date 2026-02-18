import { useMemo } from 'react'
import { useWeightLogs } from '../hooks/useWeightLogs'
import { useFoodLogs } from '../hooks/useFoodLogs'
import { useSymptomLogs } from '../hooks/useSymptomLogs'
import { useLifestyleLogs } from '../hooks/useLifestyleLogs'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { formatDate } from '../lib/utils'

export default function Insights() {
  const { logs: weightLogs } = useWeightLogs()
  const { logs: foodLogs } = useFoodLogs()
  const { logs: symptomLogs } = useSymptomLogs()
  const { logs: lifestyleLogs } = useLifestyleLogs()

  // Correlation: Sleep vs Fatigue
  const sleepFatigueCorrelation = useMemo(() => {
    const data: Array<{ date: string; sleep: number; fatigue: number }> = []
    
    lifestyleLogs.forEach((lifestyle) => {
      if (lifestyle.sleep_hours && lifestyle.sleep_quality) {
        const fatigueLogs = symptomLogs.filter(
          (s) => s.logged_at === lifestyle.logged_at && s.symptom_type === 'fatigue'
        )
        if (fatigueLogs.length > 0) {
          const avgFatigue = fatigueLogs.reduce((sum, log) => sum + log.severity, 0) / fatigueLogs.length
          data.push({
            date: lifestyle.logged_at,
            sleep: lifestyle.sleep_hours,
            fatigue: avgFatigue,
          })
        }
      }
    })

    if (data.length < 2) return null

    const highSleepDays = data.filter((d) => d.sleep >= 7)
    const lowSleepDays = data.filter((d) => d.sleep < 7)

    if (highSleepDays.length === 0 || lowSleepDays.length === 0) return null

    const avgFatigueHighSleep =
      highSleepDays.reduce((sum, d) => sum + d.fatigue, 0) / highSleepDays.length
    const avgFatigueLowSleep =
      lowSleepDays.reduce((sum, d) => sum + d.fatigue, 0) / lowSleepDays.length

    const improvement = ((avgFatigueLowSleep - avgFatigueHighSleep) / avgFatigueLowSleep) * 100

    return {
      improvement: Math.round(improvement),
      highSleepAvg: Math.round(avgFatigueHighSleep * 10) / 10,
      lowSleepAvg: Math.round(avgFatigueLowSleep * 10) / 10,
      dataPoints: data.length,
    }
  }, [lifestyleLogs, symptomLogs])

  // Correlation: Food category vs Symptoms
  const foodSymptomCorrelation = useMemo(() => {
    const correlations: Array<{
      category: string
      symptom: string
      avgSeverity: number
      count: number
    }> = []

    const categories = ['blood_sugar_friendly', 'moderate', 'inflammatory']
    const symptoms = ['bloating', 'fatigue', 'mood']

    categories.forEach((category) => {
      symptoms.forEach((symptom) => {
        const foodDates = foodLogs
          .filter((f) => f.category === category)
          .map((f) => new Date(f.logged_at).toISOString().split('T')[0])

        const symptomLogsForCategory = symptomLogs.filter(
          (s) => foodDates.includes(s.logged_at) && s.symptom_type === symptom
        )

        if (symptomLogsForCategory.length > 0) {
          const avgSeverity =
            symptomLogsForCategory.reduce((sum, log) => sum + log.severity, 0) /
            symptomLogsForCategory.length
          correlations.push({
            category,
            symptom,
            avgSeverity: Math.round(avgSeverity * 10) / 10,
            count: symptomLogsForCategory.length,
          })
        }
      })
    })

    return correlations
  }, [foodLogs, symptomLogs])

  // Weight trend
  const weightTrend = useMemo(() => {
    const sorted = [...weightLogs]
      .sort((a, b) => new Date(a.logged_at).getTime() - new Date(b.logged_at).getTime())
      .slice(-30) // Last 30 entries

    return sorted.map((log) => ({
      date: formatDate(log.logged_at),
      weight: log.weight,
      unit: log.unit,
    }))
  }, [weightLogs])

  // Monthly summary
  const monthlySummary = useMemo(() => {
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthStartStr = monthStart.toISOString().split('T')[0]

    const monthWeightLogs = weightLogs.filter(
      (log) => new Date(log.logged_at).toISOString() >= monthStartStr
    )
    const monthFoodLogs = foodLogs.filter(
      (log) => new Date(log.logged_at).toISOString() >= monthStartStr
    )
    const monthSymptomLogs = symptomLogs.filter((log) => log.logged_at >= monthStartStr)
    const monthLifestyleLogs = lifestyleLogs.filter((log) => log.logged_at >= monthStartStr)

    const avgSleep =
      monthLifestyleLogs
        .filter((l) => l.sleep_hours)
        .reduce((sum, l) => sum + (l.sleep_hours || 0), 0) /
      monthLifestyleLogs.filter((l) => l.sleep_hours).length || 0

    const avgStress =
      monthLifestyleLogs
        .filter((l) => l.stress_level)
        .reduce((sum, l) => sum + (l.stress_level || 0), 0) /
      monthLifestyleLogs.filter((l) => l.stress_level).length || 0

    return {
      weightEntries: monthWeightLogs.length,
      foodEntries: monthFoodLogs.length,
      symptomEntries: monthSymptomLogs.length,
      avgSleep: Math.round(avgSleep * 10) / 10,
      avgStress: Math.round(avgStress * 10) / 10,
    }
  }, [weightLogs, foodLogs, symptomLogs, lifestyleLogs])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Insights</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Discover patterns and correlations in your health data
        </p>
      </div>

      {/* Monthly Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="card text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">Weight Entries</p>
          <p className="text-2xl font-bold mt-1">{monthlySummary.weightEntries}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">Food Entries</p>
          <p className="text-2xl font-bold mt-1">{monthlySummary.foodEntries}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">Symptom Entries</p>
          <p className="text-2xl font-bold mt-1">{monthlySummary.symptomEntries}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">Avg Sleep</p>
          <p className="text-2xl font-bold mt-1">
            {monthlySummary.avgSleep > 0 ? `${monthlySummary.avgSleep}h` : 'N/A'}
          </p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">Avg Stress</p>
          <p className="text-2xl font-bold mt-1">
            {monthlySummary.avgStress > 0 ? `${monthlySummary.avgStress}/5` : 'N/A'}
          </p>
        </div>
      </div>

      {/* Sleep vs Fatigue Correlation */}
      {sleepFatigueCorrelation && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Sleep & Fatigue Correlation</h2>
          <div className="bg-lavender-50 dark:bg-lavender-900/20 p-4 rounded-lg mb-4">
            <p className="text-lg">
              On days you logged {sleepFatigueCorrelation.dataPoints >= 7 ? '7+' : 'more'} hours of sleep,
              fatigue scores were{' '}
              <span className="font-bold text-lavender-700 dark:text-lavender-400">
                {sleepFatigueCorrelation.improvement > 0 ? `${sleepFatigueCorrelation.improvement}% lower` : `${Math.abs(sleepFatigueCorrelation.improvement)}% higher`}
              </span>
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Average fatigue with 7+ hours sleep: {sleepFatigueCorrelation.highSleepAvg}/5
              <br />
              Average fatigue with less sleep: {sleepFatigueCorrelation.lowSleepAvg}/5
            </p>
          </div>
        </div>
      )}

      {/* Food vs Symptoms */}
      {foodSymptomCorrelation.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Food Category & Symptom Patterns</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2">Category</th>
                  <th className="text-left py-2">Symptom</th>
                  <th className="text-right py-2">Avg Severity</th>
                  <th className="text-right py-2">Data Points</th>
                </tr>
              </thead>
              <tbody>
                {foodSymptomCorrelation.map((corr, idx) => (
                  <tr key={idx} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-2">
                      {corr.category === 'blood_sugar_friendly' && '🟢 Blood Sugar Friendly'}
                      {corr.category === 'moderate' && '🟡 Moderate'}
                      {corr.category === 'inflammatory' && '🔴 Inflammatory'}
                    </td>
                    <td className="py-2 capitalize">{corr.symptom}</td>
                    <td className="text-right py-2 font-medium">{corr.avgSeverity}/5</td>
                    <td className="text-right py-2 text-gray-600 dark:text-gray-400">
                      {corr.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Weight Trend */}
      {weightTrend.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Weight Trend (Last 30 Entries)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weightTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '12px' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#7c3aed"
                strokeWidth={2}
                dot={{ fill: '#7c3aed', r: 4 }}
                name="Weight"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {sleepFatigueCorrelation === null && foodSymptomCorrelation.length === 0 && weightTrend.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            Not enough data yet to generate insights
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Keep logging your data to see patterns and correlations
          </p>
        </div>
      )}
    </div>
  )
}
