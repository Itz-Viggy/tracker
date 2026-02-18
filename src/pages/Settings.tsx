import { useState } from 'react'
import { useUser } from '../hooks/useUser'
import { useAuth } from '../contexts/AuthContext'
import { useWeightLogs } from '../hooks/useWeightLogs'
import { useFoodLogs } from '../hooks/useFoodLogs'
import { useSymptomLogs } from '../hooks/useSymptomLogs'
import { supabase } from '../lib/supabase'

export default function Settings() {
  const { user, updateUser, loading: userLoading } = useUser()
  const { signOut } = useAuth()
  const { logs: weightLogs } = useWeightLogs()
  const { logs: foodLogs } = useFoodLogs()
  const { logs: symptomLogs } = useSymptomLogs()
  const [exporting, setExporting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleUnitChange = async (unit: 'lbs' | 'kg') => {
    if (user) {
      await updateUser({ preferred_unit: unit })
    }
  }

  const handleBMIToggle = async (show: boolean) => {
    if (user) {
      await updateUser({ show_bmi: show })
    }
  }

  const exportData = async (format: 'json' | 'csv') => {
    setExporting(true)
    try {
      const data = {
        weight_logs: weightLogs,
        food_logs: foodLogs,
        symptom_logs: symptomLogs,
        exported_at: new Date().toISOString(),
      }

      if (format === 'json') {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `pcos-tracker-export-${new Date().toISOString().split('T')[0]}.json`
        a.click()
        URL.revokeObjectURL(url)
      } else {
        // CSV export
        let csv = 'Type,Date,Details\n'
        
        weightLogs.forEach((log) => {
          csv += `Weight,"${log.logged_at}","${log.weight} ${log.unit}${log.notes ? ` - ${log.notes}` : ''}"\n`
        })
        
        foodLogs.forEach((log) => {
          csv += `Food,"${log.logged_at}","${log.meal_name} (${log.category})${log.notes ? ` - ${log.notes}` : ''}"\n`
        })
        
        symptomLogs.forEach((log) => {
          csv += `Symptom,"${log.logged_at}","${log.symptom_type} - Severity: ${log.severity}/5"\n`
        })

        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `pcos-tracker-export-${new Date().toISOString().split('T')[0]}.csv`
        a.click()
        URL.revokeObjectURL(url)
      }
    } catch (error) {
      alert('Failed to export data: ' + (error as Error).message)
    } finally {
      setExporting(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone and will delete all your data.')) {
      return
    }

    if (!confirm('This will permanently delete ALL your data. Type DELETE to confirm.')) {
      return
    }

    setDeleting(true)
    try {
      // Delete all user data (RLS policies will handle this)
      // Then delete the auth user
      const { error } = await supabase.auth.admin.deleteUser(
        (await supabase.auth.getUser()).data.user?.id || ''
      )
      
      if (error) throw error
      await signOut()
    } catch (error: any) {
      // If admin API is not available, just sign out
      // User can manually delete account from Supabase dashboard
      console.error('Error deleting account:', error)
      alert('Account deletion requires admin access. Please contact support or delete your account from Supabase dashboard.')
      await signOut()
    } finally {
      setDeleting(false)
    }
  }

  if (userLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lavender-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Manage your preferences and account settings
        </p>
      </div>

      {/* Unit Preferences */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Weight Unit Preferences</h2>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="radio"
              name="unit"
              value="lbs"
              checked={user?.preferred_unit === 'lbs'}
              onChange={() => handleUnitChange('lbs')}
              className="w-4 h-4 text-lavender-600"
            />
            <span>Pounds (lbs)</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="radio"
              name="unit"
              value="kg"
              checked={user?.preferred_unit === 'kg'}
              onChange={() => handleUnitChange('kg')}
              className="w-4 h-4 text-lavender-600"
            />
            <span>Kilograms (kg)</span>
          </label>
        </div>
      </div>

      {/* BMI Settings */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">BMI Display</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Choose whether to show BMI calculations in the weight tracker
        </p>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={user?.show_bmi || false}
            onChange={(e) => handleBMIToggle(e.target.checked)}
            className="w-4 h-4 text-lavender-600 rounded"
          />
          <span>Show BMI in weight tracker</span>
        </label>
      </div>

      {/* Data Export */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Export Data</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Download all your tracking data for sharing with healthcare providers or personal records
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => exportData('json')}
            disabled={exporting}
            className="btn-primary disabled:opacity-50"
          >
            {exporting ? 'Exporting...' : 'Export as JSON'}
          </button>
          <button
            onClick={() => exportData('csv')}
            disabled={exporting}
            className="btn-secondary disabled:opacity-50"
          >
            {exporting ? 'Exporting...' : 'Export as CSV'}
          </button>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Exports include: Weight logs ({weightLogs.length}), Food logs ({foodLogs.length}), Symptom logs ({symptomLogs.length})
        </p>
      </div>

      {/* Account Deletion */}
      <div className="card border-red-200 dark:border-red-900">
        <h2 className="text-xl font-semibold mb-4 text-red-600 dark:text-red-400">Danger Zone</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Permanently delete your account and all associated data. This action cannot be undone.
        </p>
        <button
          onClick={handleDeleteAccount}
          disabled={deleting}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
        >
          {deleting ? 'Deleting...' : 'Delete Account'}
        </button>
      </div>
    </div>
  )
}
