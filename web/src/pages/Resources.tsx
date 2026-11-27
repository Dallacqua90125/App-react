import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Resource } from '../types/database'
import { useAuth } from '../context/AuthContext'

function toLocalInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function Resources() {
  const { user } = useAuth()
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<Resource | null>(null)
  const [startsAt, setStartsAt] = useState(() => {
    const d = new Date()
    d.setHours(d.getHours() + 1, 0, 0, 0)
    return toLocalInputValue(d)
  })
  const [endsAt, setEndsAt] = useState(() => {
    const d = new Date()
    d.setHours(d.getHours() + 3, 0, 0, 0)
    return toLocalInputValue(d)
  })
  const [notes, setNotes] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    void load()
  }, [])

  async function load() {
    setLoading(true)
    setError('')
    const { data, error: err } = await supabase
      .from('resources')
      .select('*')
      .eq('active', true)
      .order('name')
    if (err) setError(err.message)
    else setResources(data ?? [])
    setLoading(false)
  }

  async function onReserve(e: FormEvent) {
    e.preventDefault()
    if (!selected || !user) return
    setSaving(true)
    setMessage('')
    setError('')
    const { error: err } = await supabase.from('reservations').insert({
      resource_id: selected.id,
      user_id: user.id,
      starts_at: new Date(startsAt).toISOString(),
      ends_at: new Date(endsAt).toISOString(),
      status: 'pending',
      notes: notes.trim(),
    })
    if (err) setError(err.message)
    else {
      setMessage('Reserva enviada! Aguarde aprovação do administrador.')
      setSelected(null)
      setNotes('')
    }
    setSaving(false)
  }

  return (
    <section>
      <div className="section-head">
        <div>
          <h1>Recursos disponíveis</h1>
          <p>Escolha uma sala ou equipamento e envie sua solicitação.</p>
        </div>
      </div>

      {loading && <p>Carregando recursos...</p>}
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <div className="resource-grid">
        {resources.map((r) => (
          <article key={r.id} className="resource-item">
            <h3>{r.name}</h3>
            <p>{r.description}</p>
            <ul>
              <li>
                <strong>Local:</strong> {r.location}
              </li>
              <li>
                <strong>Capacidade:</strong> {r.capacity}
              </li>
            </ul>
            <button type="button" className="btn primary" onClick={() => setSelected(r)}>
              Reservar
            </button>
          </article>
        ))}
      </div>

      {selected && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={onReserve}
          >
            <h2>Reservar — {selected.name}</h2>
            <label>
              Início
              <input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                required
              />
            </label>
            <label>
              Fim
              <input
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                required
              />
            </label>
            <label>
              Observações
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Motivo da reserva (opcional)"
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setSelected(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn primary" disabled={saving}>
                {saving ? 'Enviando...' : 'Solicitar reserva'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
