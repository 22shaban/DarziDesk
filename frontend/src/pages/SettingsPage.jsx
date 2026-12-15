import { useEffect, useState } from 'react'
import { FiCheckCircle, FiDatabase, FiDownload, FiKey, FiSave, FiUser } from 'react-icons/fi'
import apiClient, { authStorage } from '../api/client'

function SettingsPage() {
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

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h4 fw-bold mb-1" style={{ color: '#0f2140' }}>
          Settings
        </h1>
        <p className="text-muted small mb-0">
          Configure store profile, owner password, and local SQLite database backup
        </p>
      </div>

      {/* Tabs (100% Local — no AWS Integration tab) */}
      <div className="dd-card d-flex flex-wrap gap-2 py-3">
        <button
          type="button"
          className={`btn btn-sm d-inline-flex align-items-center gap-2 ${
            activeTab === 'profile' ? 'btn-navy' : 'btn-light border text-secondary'
          }`}
          onClick={() => {
            setActiveTab('profile')
            setStatusMsg('')
            setErrorMsg('')
          }}
        >
          <FiUser size={14} />
          <span>Store Profile</span>
        </button>

        <button
          type="button"
          className={`btn btn-sm d-inline-flex align-items-center gap-2 ${
            activeTab === 'password' ? 'btn-navy' : 'btn-light border text-secondary'
          }`}
          onClick={() => {
            setActiveTab('password')
            setStatusMsg('')
            setErrorMsg('')
          }}
        >
          <FiKey size={14} />
          <span>Change Password</span>
        </button>

        <button
          type="button"
          className={`btn btn-sm d-inline-flex align-items-center gap-2 ${
            activeTab === 'backup' ? 'btn-navy' : 'btn-light border text-secondary'
          }`}
          onClick={() => {
            setActiveTab('backup')
            setStatusMsg('')
            setErrorMsg('')
          }}
        >
          <FiDatabase size={14} />
          <span>Backup &amp; Restore</span>
        </button>
      </div>

      {statusMsg && (
        <div className="alert alert-success py-2 px-3 small d-flex align-items-center gap-2 mb-0">
          <FiCheckCircle />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && <div className="alert alert-danger py-2 px-3 small mb-0">{errorMsg}</div>}

      <div className="dd-card">
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="row g-3" style={{ maxWidth: 680 }}>
            <div className="col-6">
              <label className="form-label small fw-semibold">Shop Name</label>
              <input
                type="text"
                className="form-control"
                value={profile.shop_name}
                onChange={(e) => setProfile({ ...profile, shop_name: e.target.value })}
                required
              />
            </div>
            <div className="col-6">
              <label className="form-label small fw-semibold">Owner Name</label>
              <input
                type="text"
                className="form-control"
                value={profile.owner_name}
                onChange={(e) => setProfile({ ...profile, owner_name: e.target.value })}
              />
            </div>
            <div className="col-6">
              <label className="form-label small fw-semibold">Phone</label>
              <input
                type="text"
                className="form-control"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <div className="col-6">
              <label className="form-label small fw-semibold">Email (Optional)</label>
              <input
                type="email"
                className="form-control"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Address</label>
              <input
                type="text"
                className="form-control"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Shop Logo Upload</label>
              <div className="d-flex align-items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={handleLogoUpload}
                />
                {profile.logo_url && (
                  <img
                    src={profile.logo_url}
                    alt="Shop logo preview"
                    style={{ width: 48, height: 48, objectFit: 'contain', borderRadius: 6 }}
                  />
                )}
              </div>
            </div>
            <div className="col-12 pt-2">
              <button type="submit" className="btn-gold" disabled={saving}>
                <FiSave size={15} />
                <span>{saving ? 'Saving...' : 'Save Store Profile'}</span>
              </button>
            </div>
          </form>
        )}

        {activeTab === 'password' && (
          <form onSubmit={handleChangePassword} className="d-flex flex-column gap-3" style={{ maxWidth: 420 }}>
            <div>
              <label className="form-label small fw-semibold">Current Password</label>
              <input
                type="password"
                className="form-control"
                value={passwords.current_password}
                onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label small fw-semibold">New Password</label>
              <input
                type="password"
                minLength={6}
                className="form-control"
                value={passwords.new_password}
                onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label small fw-semibold">Confirm New Password</label>
              <input
                type="password"
                minLength={6}
                className="form-control"
                value={passwords.confirm_password}
                onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })}
                required
              />
            </div>
            <div className="pt-2">
              <button type="submit" className="btn-gold" disabled={saving}>
                <FiKey size={15} />
                <span>{saving ? 'Updating...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        )}

        {activeTab === 'backup' && (
          <div className="d-flex flex-column gap-3" style={{ maxWidth: 520 }}>
            <h2 className="h6 fw-bold mb-0" style={{ color: '#0f2140' }}>
              Local SQLite Database Backup
            </h2>
            <p className="text-muted small mb-0">
              Download a full copy of your local <code>darzidesk.db</code> SQLite database file for
              safekeeping or offline transfer.
            </p>
            <div>
              <button type="button" className="btn-gold" onClick={handleDownloadDb}>
                <FiDownload size={16} />
                <span>Download darzidesk.db</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SettingsPage
