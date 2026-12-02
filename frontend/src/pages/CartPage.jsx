import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../format'
import ProductImage from '../components/ProductImage'
import { BagIcon, ShieldIcon, TrashIcon } from '../components/Icons'

const FREE_DELIVERY_FROM = 999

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
  const total = cart?.total ?? 0
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const toFreeDelivery = Math.max(0, FREE_DELIVERY_FROM - total)

  return (
    <section className="page">
      <div className="page-head">
        <h1>Your cart</h1>
        {items.length > 0 && (
          <p className="muted">
            {itemCount} item{itemCount === 1 ? '' : 's'}
          </p>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {items.length === 0 ? (
        <div className="empty big">
          <BagIcon width={40} height={40} />
          <h2>Your cart is empty</h2>
          <p className="muted">Browse the catalogue and add something you love.</p>
          <Link to="/" className="btn btn-primary">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <ul className="cart-items">
            {items.map((item) => (
              <li key={item.productId} className="cart-item">
                <Link to={`/products/${item.productId}`} className="cart-thumb">
                  <ProductImage src={item.imageUrl} name={item.productName} size={200} />
                </Link>
                <div className="cart-info">
                  <Link to={`/products/${item.productId}`} className="cart-name">
                    {item.productName}
                  </Link>
                  <span className="muted">{formatPrice(item.price)} each</span>
                  <div className="qty small">
                    <button
                      className="qty-btn"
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
                      className="qty-btn"
                      disabled={busy !== null}
                      onClick={() =>
                        run(item.productId, () => update(item.productId, item.quantity + 1))
                      }
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="cart-side">
                  <strong>{formatPrice(item.subtotal)}</strong>
                  <button
                    className="icon-btn danger"
                    disabled={busy !== null}
                    onClick={() => run(item.productId, () => remove(item.productId))}
                    aria-label={`Remove ${item.productName}`}
                    title="Remove"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className="card summary">
            <h2>Order summary</h2>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <span className={toFreeDelivery === 0 ? 'free' : ''}>
                {toFreeDelivery === 0 ? 'Free' : 'Calculated at dispatch'}
              </span>
            </div>
            {toFreeDelivery > 0 && (
              <div className="progress-note">
                <div className="progress">
                  <span style={{ width: `${Math.min(100, (total / FREE_DELIVERY_FROM) * 100)}%` }} />
                </div>
                Add {formatPrice(toFreeDelivery)} more for free delivery
              </div>
            )}
            <div className="summary-row total">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <button
              className="btn btn-primary btn-block btn-lg"
              disabled={busy !== null}
              onClick={checkout}
            >
              {busy === 'checkout' ? 'Placing order…' : 'Place order'}
            </button>
            <p className="secure-note">
              <ShieldIcon width={16} height={16} /> Secure checkout
            </p>
          </aside>
        </div>
      )}
    </section>
  )
}
