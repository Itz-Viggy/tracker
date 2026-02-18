import { useState } from 'react'
import { SymptomLog, PREDEFINED_SYMPTOMS } from '../../types'
import { useCustomSymptoms } from '../../hooks/useCustomSymptoms'

interface SymptomLogFormProps {
  onSubmit: (log: Omit<SymptomLog, 'id' | 'user_id' | 'created_at'>) => Promise<{ error: any }>
  loggedDate: string
}

const symptomLabels: Record<string, string> = {
  bloating: 'Bloating',
  fatigue: 'Fatigue',
  acne: 'Acne / Skin Changes',
  hair_changes: 'Hair Loss / Excess Hair Growth',
  mood: 'Mood Swings / Anxiety / Depression',
  cramps: 'Cramps / Pelvic Pain',
  brain_fog: 'Brain Fog',
}

export default function SymptomLogForm({ onSubmit, loggedDate }: SymptomLogFormProps) {
  const { symptoms: customSymptoms, addSymptom } = useCustomSymptoms()
  const [selectedSymptom, setSelectedSymptom] = useState<string>('')
  const [severity, setSeverity] = useState<number>(3)
  const [newSymptomName, setNewSymptomName] = useState('')
  const [showAddCustom, setShowAddCustom] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const allSymptoms = [
    ...PREDEFINED_SYMPTOMS.map((s) => ({ type: s, name: symptomLabels[s] || s, isCustom: false })),
    ...customSymptoms.map((s) => ({ type: s.name, name: s.name, isCustom: true })),
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!selectedSymptom) {
      setError('Please select a symptom')
      return
    }

    setLoading(true)
    const result = await onSubmit({
      symptom_type: selectedSymptom,
      severity,
      logged_at: loggedDate,
    })

    if (result.error) {
      setError(result.error.message || 'Failed to save symptom log')
      setLoading(false)
    } else {
      setSelectedSymptom('')
      setSeverity(3)
      setLoading(false)
    }
  }

  const handleAddCustomSymptom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSymptomName.trim()) {
      setError('Please enter a symptom name')
      return
    }

    const result = await addSymptom(newSymptomName.trim())
    if (result.error) {
      setError(result.error.message || 'Failed to add custom symptom')
    } else {
      setNewSymptomName('')
      setShowAddCustom(false)
      setSelectedSymptom(result.data?.name || '')
      setError('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-300 rounded-lg">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="symptom" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Symptom
        </label>
        <select
          id="symptom"
          value={selectedSymptom}
          onChange={(e) => setSelectedSymptom(e.target.value)}
          className="input-field"
          required
        >
          <option value="">Select a symptom</option>
          {allSymptoms.map((symptom) => (
            <option key={symptom.type} value={symptom.type}>
              {symptom.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setShowAddCustom(!showAddCustom)}
          className="mt-2 text-sm text-lavender-600 dark:text-lavender-400 hover:underline"
        >
          {showAddCustom ? 'Cancel' : '+ Add custom symptom'}
        </button>
        {showAddCustom && (
          <form onSubmit={handleAddCustomSymptom} className="mt-2 flex gap-2">
            <input
              type="text"
              value={newSymptomName}
              onChange={(e) => setNewSymptomName(e.target.value)}
              className="flex-1 input-field"
              placeholder="Enter symptom name"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-lavender-600 text-white rounded-lg hover:bg-lavender-700"
            >
              Add
            </button>
          </form>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Severity: {severity}/5
        </label>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="1"
            max="5"
            value={severity}
            onChange={(e) => setSeverity(parseInt(e.target.value))}
            className="flex-1"
          />
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSeverity(level)}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  severity === level
                    ? 'bg-lavender-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
          <span>Mild</span>
          <span>Moderate</span>
          <span>Severe</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !selectedSymptom}
        className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Saving...' : 'Log Symptom'}
      </button>
    </form>
  )
}
