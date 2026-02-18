import { useState, useMemo, useEffect } from 'react'
import { useLifestyleLogs } from '../hooks/useLifestyleLogs'
import { formatDate } from '../lib/utils'

export default function LifestyleLogs() {
  const { logs, loading, addOrUpdateLog } = useLifestyleLogs()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  
  const [sleepHours, setSleepHours] = useState('')
  const [sleepQuality, setSleepQuality] = useState<number>(3)
  const [exerciseType, setExerciseType] = useState('')
  const [exerciseDuration, setExerciseDuration] = useState('')
  const [exerciseIntensity, setExerciseIntensity] = useState<'low' | 'medium' | 'high'>('medium')
  const [stressLevel, setStressLevel] = useState<number>(3)
  const [stressNote, setStressNote] = useState('')
  const [waterIntake, setWaterIntake] = useState('')

  const todayLog = useMemo(() => {
    return logs.find((log) => log.logged_at === selectedDate)
  }, [logs, selectedDate])

  useEffect(() => {
    if (todayLog) {
      setSleepHours(todayLog.sleep_hours?.toString() || '')
      setSleepQuality(todayLog.sleep_quality || 3)
      setExerciseType(todayLog.exercise_type || '')
      setExerciseDuration(todayLog.exercise_duration?.toString() || '')
      setExerciseIntensity(todayLog.exercise_intensity || 'medium')
      setStressLevel(todayLog.stress_level || 3)
      setStressNote(todayLog.stress_note || '')
      setWaterIntake(todayLog.water_intake_ml?.toString() || '')
    } else {
      setSleepHours('')
      setSleepQuality(3)
      setExerciseType('')
      setExerciseDuration('')
      setExerciseIntensity('medium')
      setStressLevel(3)
      setStressNote('')
      setWaterIntake('')
    }
  }, [todayLog, selectedDate])

  const handleSave = async () => {
    await addOrUpdateLog({
      logged_at: selectedDate,
      sleep_hours: sleepHours ? parseFloat(sleepHours) : undefined,
      sleep_quality: sleepQuality,
      exercise_type: exerciseType.trim() || undefined,
      exercise_duration: exerciseDuration ? parseInt(exerciseDuration) : undefined,
      exercise_intensity: exerciseType ? exerciseIntensity : undefined,
      stress_level: stressLevel,
      stress_note: stressNote.trim() || undefined,
      water_intake_ml: waterIntake ? parseInt(waterIntake) : undefined,
    })
    alert('Lifestyle data saved!')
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Lifestyle Logs</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Track sleep, exercise, stress, and water intake
        </p>
      </div>

      <div className="card">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sleep */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">😴 Sleep</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Hours Slept
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="24"
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                className="input-field"
                placeholder="e.g., 7.5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Sleep Quality: {sleepQuality}/5
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSleepQuality(level)}
                    className={`flex-1 h-10 rounded-lg ${
                      sleepQuality === level
                        ? 'bg-lavender-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Exercise */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">🏃 Exercise</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Exercise Type
              </label>
              <input
                type="text"
                value={exerciseType}
                onChange={(e) => setExerciseType(e.target.value)}
                className="input-field"
                placeholder="e.g., Running, Yoga, Walking"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                min="0"
                value={exerciseDuration}
                onChange={(e) => setExerciseDuration(e.target.value)}
                className="input-field"
                placeholder="e.g., 30"
              />
            </div>
            {exerciseType && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Intensity
                </label>
                <select
                  value={exerciseIntensity}
                  onChange={(e) => setExerciseIntensity(e.target.value as 'low' | 'medium' | 'high')}
                  className="input-field"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            )}
          </div>

          {/* Stress */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">😰 Stress</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Stress Level: {stressLevel}/5
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setStressLevel(level)}
                    className={`flex-1 h-10 rounded-lg ${
                      stressLevel === level
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Notes (optional)
              </label>
              <textarea
                value={stressNote}
                onChange={(e) => setStressNote(e.target.value)}
                className="input-field"
                rows={2}
                placeholder="What's causing stress?"
              />
            </div>
          </div>

          {/* Water */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">💧 Water Intake</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Water Intake (ml)
              </label>
              <input
                type="number"
                min="0"
                value={waterIntake}
                onChange={(e) => setWaterIntake(e.target.value)}
                className="input-field"
                placeholder="e.g., 2000"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                ~8 glasses = 2000ml
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="mt-6 w-full btn-primary"
        >
          Save Lifestyle Data
        </button>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Recent Entries</h3>
        {logs.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No lifestyle entries yet. Start tracking!
          </p>
        ) : (
          <div className="space-y-3">
            {logs.slice(0, 10).map((log) => (
              <div
                key={log.id}
                className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="font-medium mb-2">{formatDate(log.logged_at)}</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                  {log.sleep_hours && (
                    <div>😴 Sleep: {log.sleep_hours}h ({log.sleep_quality}/5)</div>
                  )}
                  {log.exercise_type && (
                    <div>
                      🏃 {log.exercise_type} ({log.exercise_duration}min, {log.exercise_intensity})
                    </div>
                  )}
                  {log.stress_level && (
                    <div>😰 Stress: {log.stress_level}/5</div>
                  )}
                  {log.water_intake_ml && (
                    <div>💧 Water: {log.water_intake_ml}ml</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
