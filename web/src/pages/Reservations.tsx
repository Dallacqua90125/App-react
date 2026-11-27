import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Reservation } from '../types/database'
import { useAuth } from '../context/AuthContext'

const statusLabel: Record<string, string> = {
  pending: 'Pendente',
  approved: 'Aprovada',
  rejected: 'Rejeitada',
  cancelled: 'Cancelada',
}

export function Reservations() {
  const { user } = useAuth()
  const [items, setItems] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) void load()
  }, [user])

  async function load() {
    setLoading(true)
    setError('')
    const { data, error: err } = await supabase
      .from('reservations')
      .select('*, resource:resources(*)')
      .eq('user_id', user!.id)
      .order('starts_at', { ascending: false })
    if (err) setError(err.message)
    else setItems((data as Reservation[]) ?? [])
    setLoading(false)
  }

  async function cancelReservation(id: string) {
    const { error: err } = await supabase
      .from('reservations')
      .update({ status: 'cancelled' })
      .eq('id', id)
    if (err) setError(err.message)
    else void load()
  }

  return (
    <section>
      <div className="section-head">
        <div>
          <h1>Minhas reservas</h1>
          <p>Acompanhe o status e cancele solicitações ainda ativas.</p>
        </div>
        <button type="button" className="btn ghost" onClick={() => void load()}>
          Atualizar
        </button>
      </div>

      {loading && <p>Carregando...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && items.length === 0 && (
        <p className="muted">Você ainda não possui reservas.</p>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Recurso</th>
              <th>Início</th>
              <th>Fim</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.resource?.name ?? '—'}</td>
                <td>{new Date(item.starts_at).toLocaleString('pt-BR')}</td>
                <td>{new Date(item.ends_at).toLocaleString('pt-BR')}</td>
                <td>
                  <span className={`badge status-${item.status}`}>
                    {statusLabel[item.status]}
                  </span>
                </td>
                <td>
                  {(item.status === 'pending' || item.status === 'approved') && (
                    <button
                      type="button"
                      className="btn danger"
                      onClick={() => void cancelReservation(item.id)}
                    >
                      Cancelar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
