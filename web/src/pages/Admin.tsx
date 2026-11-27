import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Reservation, Resource } from '../types/database'

const statusLabel: Record<string, string> = {
  pending: 'Pendente',
  approved: 'Aprovada',
  rejected: 'Rejeitada',
  cancelled: 'Cancelada',
}

export function Admin() {
  const [pending, setPending] = useState<Reservation[]>([])
  const [resources, setResources] = useState<Resource[]>([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    name: '',
    description: '',
    location: '',
    capacity: 10,
  })

  useEffect(() => {
    void loadAll()
  }, [])

  async function loadAll() {
    setError('')
    const [resRes, pendRes] = await Promise.all([
      supabase.from('resources').select('*').order('name'),
      supabase
        .from('reservations')
        .select('*, resource:resources(*), profile:profiles(*)')
        .eq('status', 'pending')
        .order('created_at'),
    ])
    if (resRes.error) setError(resRes.error.message)
    else setResources(resRes.data ?? [])
    if (pendRes.error) setError(pendRes.error.message)
    else setPending((pendRes.data as Reservation[]) ?? [])
  }

  async function setStatus(id: string, status: 'approved' | 'rejected') {
    const { error: err } = await supabase
      .from('reservations')
      .update({ status })
      .eq('id', id)
    if (err) setError(err.message)
    else {
      setMessage(`Reserva ${status === 'approved' ? 'aprovada' : 'rejeitada'}.`)
      void loadAll()
    }
  }

  async function toggleResource(id: string, active: boolean) {
    const { error: err } = await supabase
      .from('resources')
      .update({ active: !active })
      .eq('id', id)
    if (err) setError(err.message)
    else void loadAll()
  }

  async function createResource(e: FormEvent) {
    e.preventDefault()
    const { error: err } = await supabase.from('resources').insert({
      name: form.name.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      capacity: Number(form.capacity),
      active: true,
    })
    if (err) setError(err.message)
    else {
      setMessage('Recurso criado.')
      setForm({ name: '', description: '', location: '', capacity: 10 })
      void loadAll()
    }
  }

  return (
    <section className="admin-grid">
      <div>
        <div className="section-head">
          <div>
            <h1>Aprovações</h1>
            <p>Analise solicitações pendentes dos usuários.</p>
          </div>
          <button type="button" className="btn ghost" onClick={() => void loadAll()}>
            Atualizar
          </button>
        </div>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        {pending.length === 0 && (
          <p className="muted">Nenhuma reserva pendente.</p>
        )}
        <div className="stack">
          {pending.map((item) => (
            <article key={item.id} className="admin-card">
              <h3>{item.resource?.name}</h3>
              <p>
                Solicitante: <strong>{item.profile?.full_name ?? '—'}</strong>
              </p>
              <p>
                {new Date(item.starts_at).toLocaleString('pt-BR')} →{' '}
                {new Date(item.ends_at).toLocaleString('pt-BR')}
              </p>
              {item.notes && <p className="muted">{item.notes}</p>}
              <span className="badge status-pending">{statusLabel.pending}</span>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn danger"
                  onClick={() => void setStatus(item.id, 'rejected')}
                >
                  Rejeitar
                </button>
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => void setStatus(item.id, 'approved')}
                >
                  Aprovar
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div>
        <h2>Recursos</h2>
        <form className="admin-form" onSubmit={createResource}>
          <label>
            Nome
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label>
            Descrição
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
          <label>
            Local
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
          </label>
          <label>
            Capacidade
            <input
              type="number"
              min={1}
              value={form.capacity}
              onChange={(e) =>
                setForm({ ...form, capacity: Number(e.target.value) })
              }
              required
            />
          </label>
          <button type="submit" className="btn primary">
            Adicionar recurso
          </button>
        </form>

        <div className="stack" style={{ marginTop: '1.25rem' }}>
          {resources.map((r) => (
            <article key={r.id} className="admin-card">
              <h3>
                {r.name}{' '}
                <span className={`badge ${r.active ? 'status-approved' : 'status-cancelled'}`}>
                  {r.active ? 'Ativo' : 'Inativo'}
                </span>
              </h3>
              <p className="muted">
                {r.location} · capacidade {r.capacity}
              </p>
              <button
                type="button"
                className="btn ghost"
                onClick={() => void toggleResource(r.id, r.active)}
              >
                {r.active ? 'Desativar' : 'Reativar'}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
