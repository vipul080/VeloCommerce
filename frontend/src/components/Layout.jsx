import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { CartIcon } from './Icons'

export default function Layout() {
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">V</span>
            <span>
              Velo<span className="brand-accent">Commerce</span>
            </span>
          </Link>
          {user && (
            <nav className="nav">
              <NavLink to="/" end>
                Shop
              </NavLink>
              <NavLink to="/orders">Orders</NavLink>
              {user.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
              <NavLink to="/cart" className="cart-link" aria-label={`Cart, ${itemCount} items`}>
                <CartIcon />
                {itemCount > 0 && <span className="badge">{itemCount}</span>}
              </NavLink>
              <span className="avatar" title={`${user.name} · ${user.email}`}>
                {user.name.charAt(0).toUpperCase()}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </nav>
          )}
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <span className="brand small">
            <span className="brand-mark">V</span> VeloCommerce
          </span>
          <span className="muted">
            React storefront · Spring Boot API ·{' '}
            <a href="/swagger-ui/index.html" target="_blank" rel="noreferrer">
              API docs
            </a>
          </span>
        </div>
      </footer>
    </div>
  )
}
