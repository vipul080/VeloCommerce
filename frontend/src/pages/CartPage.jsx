import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../format'

export default function CartPage() {
  const { cart, update, remove, refresh } = useCart()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState(null)

  const run = async (key, action) => {
    setBusy(key)
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  const checkout = () =>
    run('checkout', async () => {
      const order = await api.placeOrder()
      await refresh()
      navigate('/orders', { state: { placed: order.orderId } })
    })

  const items = cart?.items ?? []

  return (
    <section>
      <div className="page-head">
        <h1>Your cart</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {items.length === 0 ? (
        <div className="empty">
          Your cart is empty. <Link to="/">Browse products →</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th className="right">Subtotal</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.productId}>
                    <td>
                      <Link to={`/products/${item.productId}`}>{item.productName}</Link>
                    </td>
                    <td>{formatPrice(item.price)}</td>
                    <td>
                      <div className="qty">
                        <button
                          className="btn"
                          disabled={busy !== null || item.quantity <= 1}
                          onClick={() =>
                            run(item.productId, () => update(item.productId, item.quantity - 1))
                          }
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          className="btn"
                          disabled={busy !== null}
                          onClick={() =>
                            run(item.productId, () => update(item.productId, item.quantity + 1))
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="right">{formatPrice(item.subtotal)}</td>
                    <td className="right">
                      <button
                        className="btn btn-ghost btn-danger"
                        disabled={busy !== null}
                        onClick={() => run(item.productId, () => remove(item.productId))}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className="card summary">
            <h2>Summary</h2>
            <div className="summary-row">
              <span>Items</span>
              <span>{items.reduce((sum, item) => sum + item.quantity, 0)}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>{formatPrice(cart?.total ?? 0)}</span>
            </div>
            <button
              className="btn btn-primary btn-block"
              disabled={busy !== null}
              onClick={checkout}
            >
              {busy === 'checkout' ? 'Placing order…' : 'Place order'}
            </button>
          </aside>
        </div>
      )}
    </section>
  )
}
