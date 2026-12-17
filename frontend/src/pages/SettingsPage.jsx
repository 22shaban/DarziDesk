import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Database,
  Download,
  KeyRound,
  Palette,
  Save,
  Upload,
  User,
} from 'lucide-react'
import apiClient, { authStorage } from '../api/client'
import { useTheme } from '../context/ThemeContext'

const INPUT_CLS =
  'w-full h-9 px-3 rounded-lg border border-[var(--dd-border)] bg-[var(--dd-canvas)] text-xs text-[var(--dd-ink)] focus:border-[var(--dd-border-strong)] outline-none transition-colors'

function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [activeTab, setActiveTab] = useState('profile')
  const [profile, setProfile] = useState({
    shop_name: "Royal Men's Tailor",
    owner_name: '',
    phone: '',
    email: '',
    address: '',
    logo_url: '',
  })
  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    apiClient.get('/store-profile').then((res) => {
      if (res.data) {
        setProfile({
          shop_name: res.data.shop_name || "Royal Men's Tailor",
          owner_name: res.data.owner_name || '',
          phone: res.data.phone || '',
          email: res.data.email || '',
          address: res.data.address || '',
          logo_url: res.data.logo_url || '',
        })
      }
    })
  }, [])

  const showFeedback = (msg, isError = false) => {
    if (isError) {
      setErrorMsg(msg)
      setStatusMsg('')
    } else {
      setStatusMsg(msg)
      setErrorMsg('')
    }
  }

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setProfile((prev) => ({ ...prev, logo_url: reader.result }))
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await apiClient.put('/store-profile', profile)
      window.dispatchEvent(new Event('darzidesk:profile-updated'))
      showFeedback('Store profile saved successfully.')
    } catch (err) {
      showFeedback(err.response?.data?.error || 'Failed to update store profile.', true)
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passwords.new_password !== passwords.confirm_password) {
      showFeedback('New password and confirmation do not match.', true)
      return
    }
    setSaving(true)
    try {
      const user = authStorage.getUser()
      await apiClient.post('/auth/change-password', {
        username: user?.username || 'admin',
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      })
      setPasswords({ current_password: '', new_password: '', confirm_password: '' })
      showFeedback('Password updated successfully.')
    } catch (err) {
      showFeedback(err.response?.data?.error || 'Failed to update password.', true)
    } finally {
      setSaving(false)
    }
  }

  const handleDownloadDb = async () => {
    try {
      const res = await apiClient.get('/backup', {
        params: { format: 'db' },
        responseType: 'blob',
      })
      const url = URL.createObjectURL(res.data)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'darzidesk_backup.db')
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      showFeedback('SQLite database backup downloaded.')
    } catch {
      showFeedback('Failed to download database backup.', true)
    }
  }

  const handleRestoreDb = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setSaving(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await apiClient.post('/restore', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      window.dispatchEvent(new Event('darzidesk:profile-updated'))
      showFeedback(res.data?.message || 'Database restored successfully.')
    } catch (err) {
      showFeedback(err.response?.data?.error || 'Failed to restore database.', true)
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { id: 'profile', label: 'Store Profile', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'password', label: 'Change Password', icon: KeyRound },
    { id: 'backup', label: 'Backup & Restore', icon: Database },
  ]

  const themeCards = [
    {
      id: 'neo-brutal',
      title: 'Neo-Brutalism',
      desc: 'Warm cream canvas, crisp 1.5px outlines, and Butter Yellow tactile offsets.',
      swatches: ['#FAF8F2', '#F6E266', '#F5B8A8', '#B5CBF9', '#18181B'],
    },
    {
      id: 'stoqo',
      title: 'Stoqo Clean',
      desc: 'Airy warm stone surfaces, hairline borders, matte black pills, and violet charts.',
      swatches: ['#F7F7F5', '#FFFFFF', '#141414', '#8B5CF6', '#FDE8B0'],
    },
    {
      id: 'amoled',
      title: 'AMOLED Dark',
      desc: 'Pure #000000 canvas with sharp dark surfaces and high-contrast pastel accents.',
      swatches: ['#000000', '#0E0E10', '#F6E266', '#D4B5F9', '#FAFAFA'],
    },
  ]

  return (
    <div className="space-y-4">
      <div className="pb-3 border-b border-[var(--dd-border)] flex items-center justify-between">
        <div>
          <h1 className="text-[15px] font-semibold tracking-tight">System Settings</h1>
          <p className="text-[12px] text-[var(--dd-muted)]">
            Store profile, account security, and SQLite backup &amp; restore
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="dd-surface p-1 inline-flex flex-wrap gap-1 rounded-[12px]">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setActiveTab(id)
              setStatusMsg('')
              setErrorMsg('')
            }}
            className={`h-7 px-2.5 rounded-[var(--radius-btn)] text-[11.5px] font-bold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === id
                ? 'dd-nav-active'
                : 'text-[var(--dd-muted)] hover:text-[var(--dd-ink)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="px-4 py-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="px-4 py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs">
          {errorMsg}
        </div>
      )}

      <div className="dd-surface p-6">
        {activeTab === 'appearance' && (
          <div className="space-y-4 max-w-3xl">
            <div>
              <h2 className="text-[14px] font-bold">Workspace Theme</h2>
              <p className="text-[12px] text-[var(--dd-muted)] mt-0.5">
                Switch seamlessly between Neo-Brutalism, Stoqo Clean, and AMOLED Dark.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {themeCards.map((card) => {
                const selected = theme === card.id
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setTheme(card.id)}
                    className={`p-4 rounded-[14px] border text-left flex flex-col justify-between gap-3 transition-all ${
                      selected
                        ? 'dd-nav-active'
                        : 'border-[var(--dd-border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-extrabold">{card.title}</span>
                        {selected && <Check className="w-4 h-4 shrink-0" />}
                      </div>
                      <p className="text-[11.5px] opacity-80 leading-snug">{card.desc}</p>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      {card.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-5 h-5 rounded-full border border-[#18181B]/40"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="grid grid-cols-2 gap-4 max-w-2xl">
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Shop Name
              </label>
              <input
                type="text"
                className={INPUT_CLS}
                value={profile.shop_name}
                onChange={(e) => setProfile({ ...profile, shop_name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Owner Name
              </label>
              <input
                type="text"
                className={INPUT_CLS}
                value={profile.owner_name}
                onChange={(e) => setProfile({ ...profile, owner_name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Phone
              </label>
              <input
                type="text"
                className={`${INPUT_CLS} font-mono-num`}
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Email (Optional)
              </label>
              <input
                type="email"
                className={INPUT_CLS}
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Address
              </label>
              <input
                type="text"
                className={INPUT_CLS}
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Shop Logo Upload
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="text-xs text-zinc-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-zinc-200 dark:file:border-zinc-700 file:text-xs file:font-medium file:bg-zinc-100 dark:file:bg-zinc-800 file:text-zinc-700 dark:file:text-zinc-200"
                />
                {profile.logo_url && (
                  <img
                    src={profile.logo_url}
                    alt="Shop logo preview"
                    className="w-10 h-10 object-contain rounded-lg border border-zinc-200 dark:border-zinc-700"
                  />
                )}
              </div>
            </div>
            <div className="col-span-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="dd-btn-primary h-9 px-4 text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Store Profile'}</span>
              </button>
            </div>
          </form>
        )}

        {activeTab === 'password' && (
          <form onSubmit={handleChangePassword} className="space-y-3 max-w-md">
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Current Password
              </label>
              <input
                type="password"
                className={INPUT_CLS}
                value={passwords.current_password}
                onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                New Password
              </label>
              <input
                type="password"
                minLength={6}
                className={INPUT_CLS}
                value={passwords.new_password}
                onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                minLength={6}
                className={INPUT_CLS}
                value={passwords.confirm_password}
                onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })}
                required
              />
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="dd-btn-primary h-9 px-4 text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{saving ? 'Updating...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        )}

        {activeTab === 'backup' && (
          <div className="space-y-6 max-w-xl">
            <div className="space-y-3">
              <h2 className="text-sm font-bold">Local SQLite Database Backup</h2>
              <p className="text-xs text-[var(--dd-muted)]">
                Download a full copy of your local{' '}
                <code className="font-mono-num px-1.5 py-0.5 border border-[var(--dd-border)]">
                  darzidesk.db
                </code>{' '}
                SQLite database file for safekeeping or offline transfer.
              </p>
              <div>
                <button
                  type="button"
                  onClick={handleDownloadDb}
                  className="dd-btn-primary h-9 px-4 text-xs inline-flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Download darzidesk.db</span>
                </button>
              </div>
            </div>

            <div className="pt-6 border-t border-[var(--dd-border)] space-y-3">
              <h2 className="text-sm font-bold">Restore Database (.db)</h2>
              <div className="p-3 border border-amber-500/35 bg-amber-500/10 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  This will replace your current shop data. A safety backup will be created
                  automatically.
                </span>
              </div>
              <div>
                <label className="dd-btn-outline h-9 px-4 text-xs inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{saving ? 'Restoring...' : 'Upload & Restore .db'}</span>
                  <input
                    type="file"
                    accept=".db,.sqlite,.sqlite3"
                    onChange={handleRestoreDb}
                    disabled={saving}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SettingsPage
