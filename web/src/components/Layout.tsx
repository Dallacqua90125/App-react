import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function Layout() {
  const { profile, isAdmin, signOut } = useAuth()

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">RF</span>
          <div>
            <strong>ReservaFácil</strong>
            <p>Salas e recursos acadêmicos</p>
          </div>
        </div>
        <nav className="nav">
          <NavLink to="/" end>
            Recursos
          </NavLink>
          <NavLink to="/reservas">Minhas reservas</NavLink>
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
          <NavLink to="/perfil">Perfil</NavLink>
        </nav>
        <div className="topbar-user">
          <span>{profile?.full_name || 'Usuário'}</span>
          <button type="button" className="btn ghost" onClick={() => void signOut()}>
            Sair
          </button>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  )
}
