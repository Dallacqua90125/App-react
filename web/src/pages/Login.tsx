import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function Login() {
  const { signIn, user, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('aluno@reservafacil.app')
  const [password, setPassword] = useState('Aluno123!')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) return <Navigate to="/" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha no login')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-hero">
        <p className="eyebrow">ReservaFácil</p>
        <h1>Reserve salas e recursos em um só lugar</h1>
        <p>
          Plataforma acadêmica para solicitar, acompanhar e aprovar reservas de
          laboratórios, salas e equipamentos.
        </p>
      </section>
      <form className="auth-card" onSubmit={onSubmit}>
        <h2>Entrar</h2>
        <label>
          E-mail
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>
        <label>
          Senha
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn primary" type="submit" disabled={submitting}>
          {submitting ? 'Entrando...' : 'Entrar'}
        </button>
        <p className="muted">
          Não tem conta? <Link to="/cadastro">Cadastre-se</Link>
        </p>
        <p className="hint">
          Teste: aluno@reservafacil.app / Aluno123! ou admin@reservafacil.app /
          Admin123!
        </p>
      </form>
    </div>
  )
}
