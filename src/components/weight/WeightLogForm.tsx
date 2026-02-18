import { useState } from 'react'
import { WeightLog } from '../../types'

/** Format a Date as local YYYY-MM-DDTHH:mm for datetime-local input (user's timezone). */
function toLocalDatetimeString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const h = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d}T${h}:${min}`
}

/** Get current date/time in the user's timezone for defaulting the log time. */
function nowLocal(): string {
  return toLocalDatetimeString(new Date())
}

interface WeightLogFormProps {
  onSubmit: (log: Omit<WeightLog, 'id' | 'user_id' | 'created_at'>) => Promise<{ error: any }>
  onCancel?: () => void
  initialData?: WeightLog
  preferredUnit: 'lbs' | 'kg'
}

export default function WeightLogForm({
  onSubmit,
  onCancel,
  initialData,
  preferredUnit,
}: WeightLogFormProps) {
  const [weight, setWeight] = useState(initialData?.weight.toString() || '')
  const [unit, setUnit] = useState<'lbs' | 'kg'>(initialData?.unit || preferredUnit)
  const [notes, setNotes] = useState(initialData?.notes || '')
  const [loggedAt, setLoggedAt] = useState(
    initialData?.logged_at
      ? toLocalDatetimeString(new Date(initialData.logged_at))
      : nowLocal()
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const weightNum = parseFloat(weight)
    if (isNaN(weightNum) || weightNum <= 0) {
      setError('Please enter a valid weight')
      return
    }

    setLoading(true)
    const result = await onSubmit({
      weight: weightNum,
      unit,
      notes: notes.trim() || undefined,
      logged_at: new Date(loggedAt).toISOString(),
    })

    if (result.error) {
      setError(result.error.message || 'Failed to save weight log')
      setLoading(false)
    } else {
      // Reset form if not editing (keep time in user's timezone)
      if (!initialData) {
        setWeight('')
        setNotes('')
        setLoggedAt(nowLocal())
      }
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-300 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="weight" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Weight
          </label>
          <input
            id="weight"
            type="number"
            step="0.1"
            required
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="input-field"
            placeholder="0.0"
          />
        </div>
        <div>
          <label htmlFor="unit" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Unit
          </label>
          <select
            id="unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value as 'lbs' | 'kg')}
            className="input-field"
          >
            <option value="lbs">lbs</option>
            <option value="kg">kg</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="loggedAt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Date & Time
        </label>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
          Uses your local time ({Intl.DateTimeFormat().resolvedOptions().timeZone})
        </p>
        <input
          id="loggedAt"
          type="datetime-local"
          required
          value={loggedAt}
          onChange={(e) => setLoggedAt(e.target.value)}
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Notes (optional)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="input-field"
          rows={3}
          placeholder="e.g., started new medication, period week..."
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Saving...' : initialData ? 'Update' : 'Log Weight'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
