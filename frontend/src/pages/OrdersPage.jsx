import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import OrderCard from '../components/OrderCard'

export default function OrdersPage() {
  const location = useLocation()
  const placedId = location.state?.placed
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(null)

  const load = useCallback(() => {
    api
      .myOrders()
      .then((list) => setOrders([...list].sort((a, b) => b.orderId - a.orderId)))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  useEffect(load, [load])

  const cancel = async (orderId) => {
    if (!confirm(`Cancel order #${orderId}? Items will be returned to stock.`)) return
    setBusy(orderId)
    setError(null)
    try {
      await api.cancelOrder(orderId)
      load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>Your orders</h1>
      </div>

      {placedId && (
        <div className="alert alert-ok">Order #{placedId} placed successfully. Thank you!</div>
      )}
      {error && <div className="alert alert-error">{error}</div>}
      {!orders && !error && <div className="spinner" aria-label="Loading" />}
      {orders && orders.length === 0 && (
        <div className="empty">
          You haven't placed any orders yet. <Link to="/">Start shopping →</Link>
        </div>
      )}

      <div className="stack">
        {orders?.map((order) => (
          <OrderCard
            key={order.orderId}
            order={order}
            actions={
              // The backend only lets customers cancel CONFIRMED orders.
              order.status === 'CONFIRMED' && (
                <button
                  className="btn btn-ghost btn-danger"
                  disabled={busy !== null}
                  onClick={() => cancel(order.orderId)}
                >
                  {busy === order.orderId ? 'Cancelling…' : 'Cancel order'}
                </button>
              )
            }
          />
        ))}
      </div>
    </section>
  )
}
