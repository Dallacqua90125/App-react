import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function Profile() {
  const { user, profile, refreshProfile, isAdmin } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')

  useEffect(() => {
    setFullName(profile?.full_name ?? '')
  }, [profile?.full_name])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function onSave(e: FormEvent) {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    setError('')
    setMessage('')
    const { error: err } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim() })
      .eq('id', user.id)
    if (err) setError(err.message)
    else {
      await refreshProfile()
      setMessage('Perfil atualizado.')
    }
    setSaving(false)
  }

  return (
    <section className="profile-panel">
      <div className="section-head">
        <div>
          <h1>Perfil</h1>
          <p>Gerencie seus dados de conta.</p>
        </div>
      </div>
      <form className="auth-card inline" onSubmit={onSave}>
        <label>
          E-mail
          <input value={user?.email ?? ''} disabled />
        </label>
        <label>
          Nome completo
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </label>
        <label>
          Papel
          <input value={isAdmin ? 'Administrador' : 'Usuário'} disabled />
        </label>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        <button type="submit" className="btn primary" disabled={saving}>
          {saving ? 'Salvando...' : 'Salvar'}
        </button>
      </form>
    </section>
  )
}
