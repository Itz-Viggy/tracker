import { useState } from 'react'
import { CycleLog } from '../../types'

interface PeriodLogFormProps {
  onSubmit: (log: Omit<CycleLog, 'id' | 'user_id' | 'created_at'>) => Promise<{ error: any }>
  onCancel?: () => void
  initialData?: CycleLog
}

export default function PeriodLogForm({ onSubmit, onCancel, initialData }: PeriodLogFormProps) {
  const [periodStart, setPeriodStart] = useState(
    initialData?.period_start || new Date().toISOString().split('T')[0]
  )
  const [periodEnd, setPeriodEnd] = useState(
    initialData?.period_end || ''
  )
  const [spotting, setSpotting] = useState(initialData?.spotting || false)
  const [ovulationDate, setOvulationDate] = useState(
    initialData?.ovulation_date || ''
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!periodStart) {
      setError('Please select a period start date')
      return
    }

    setLoading(true)
    const result = await onSubmit({
      period_start: periodStart,
      period_end: periodEnd || undefined,
      spotting,
      ovulation_date: ovulationDate || undefined,
    })

    if (result.error) {
      setError(result.error.message || 'Failed to save cycle log')
      setLoading(false)
    } else {
      if (!initialData) {
        setPeriodStart(new Date().toISOString().split('T')[0])
        setPeriodEnd('')
        setSpotting(false)
        setOvulationDate('')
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

      <div>
        <label htmlFor="periodStart" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Period Start Date *
        </label>
        <input
          id="periodStart"
          type="date"
          required
          value={periodStart}
          onChange={(e) => setPeriodStart(e.target.value)}
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="periodEnd" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Period End Date (optional)
        </label>
        <input
          id="periodEnd"
          type="date"
          value={periodEnd}
          onChange={(e) => setPeriodEnd(e.target.value)}
          min={periodStart}
          className="input-field"
        />
      </div>

      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={spotting}
            onChange={(e) => setSpotting(e.target.checked)}
            className="w-4 h-4 text-lavender-600 rounded"
          />
          <span>Spotting</span>
        </label>
      </div>

      <div>
        <label htmlFor="ovulationDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Ovulation Date (optional)
        </label>
        <input
          id="ovulationDate"
          type="date"
          value={ovulationDate}
          onChange={(e) => setOvulationDate(e.target.value)}
          className="input-field"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Saving...' : initialData ? 'Update' : 'Log Period'}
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
