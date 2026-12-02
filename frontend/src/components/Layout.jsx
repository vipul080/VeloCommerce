import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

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
          <NavLink to="/" className="brand">
            <span className="brand-mark">V</span> VeloCommerce
          </NavLink>
          {user && (
            <nav className="nav">
              <NavLink to="/" end>
                Shop
              </NavLink>
              <NavLink to="/orders">Orders</NavLink>
              {user.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
              <NavLink to="/cart" className="cart-link">
                Cart
                {itemCount > 0 && <span className="badge">{itemCount}</span>}
              </NavLink>
              <span className="user-chip" title={user.email}>
                {user.name}
              </span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Log out
              </button>
            </nav>
          )}
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  )
}
