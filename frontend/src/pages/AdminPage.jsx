import { useCallback, useEffect, useState } from 'react'
import { api, errorMessage } from '../api/client'
import OrderCard from '../components/OrderCard'
import ProductImage from '../components/ProductImage'
import { formatPrice } from '../format'

export default function AdminPage() {
  const [tab, setTab] = useState('products')

  return (
    <section>
      <div className="page-head">
        <h1>Admin</h1>
        <div className="tabs" role="tablist">
          <button
            role="tab"
            aria-selected={tab === 'products'}
            className={tab === 'products' ? 'active' : ''}
            onClick={() => setTab('products')}
          >
            Products
          </button>
          <button
            role="tab"
            aria-selected={tab === 'orders'}
            className={tab === 'orders' ? 'active' : ''}
            onClick={() => setTab('orders')}
          >
            Orders
          </button>
        </div>
      </div>
      {tab === 'products' ? <ProductsAdmin /> : <OrdersAdmin />}
    </section>
  )
}

/* ---------- Products ---------- */

const EMPTY_FORM = { name: '', description: '', price: 0, stock: 0, category: '', imageUrl: '' }
const ADMIN_PAGE_SIZE = 20

function ProductsAdmin() {
  const [page, setPage] = useState(0)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null)

  const load = useCallback(() => {
    api
      .products({ page, size: ADMIN_PAGE_SIZE, sort: 'id,desc' })
      .then(setData)
      .catch((err) => setError(errorMessage(err)))
  }, [page])

  useEffect(load, [load])

  const handleDelete = async (product) => {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return
    setError(null)
    try {
      await api.deleteProduct(product.id)
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div>
      <div className="section-head">
        <p className="muted">{data ? `${data.totalElements} products` : ''}</p>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>
          + New product
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {editing && (
        <ProductForm
          product={editing === 'new' ? null : editing}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            load()
          }}
        />
      )}

      {!data && !error && <div className="spinner" aria-label="Loading" />}
      {data && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th />
                <th>Name</th>
                <th>Category</th>
                <th className="right">Price</th>
                <th className="right">Stock</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.content.map((product) => (
                <tr key={product.id}>
                  <td className="muted">{product.id}</td>
                  <td>
                    <ProductImage src={product.imageUrl} name={product.name} size={96} className="admin-thumb" />
                  </td>
                  <td>{product.name}</td>
                  <td>
                    <span className="tag">{product.category}</span>
                  </td>
                  <td className="right">{formatPrice(product.price)}</td>
                  <td className={`right ${product.stock <= 0 ? 'stock out' : ''}`}>
                    {product.stock}
                  </td>
                  <td className="right nowrap">
                    <button className="btn btn-ghost" onClick={() => setEditing(product)}>
                      Edit
                    </button>
                    <button
                      className="btn btn-ghost btn-danger"
                      onClick={() => handleDelete(product)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={7} className="center muted">
                    No products yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="pagination">
          <button className="btn" disabled={page === 0} onClick={() => setPage(page - 1)}>
            ← Previous
          </button>
          <span className="muted">
            Page {page + 1} of {data.totalPages}
          </span>
          <button
            className="btn"
            disabled={page + 1 >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}

function ProductForm({ product, onCancel, onSaved }) {
  const [form, setForm] = useState(
    product
      ? {
          name: product.name,
          description: product.description ?? '',
          price: product.price,
          stock: product.stock,
          category: product.category,
          imageUrl: product.imageUrl ?? '',
        }
      : EMPTY_FORM,
  )
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const body = { ...form, imageUrl: form.imageUrl.trim() || null }
      if (product) await api.updateProduct(product.id, body)
      else await api.createProduct(body)
      onSaved()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h2>{product ? `Edit "${product.name}"` : 'New product'}</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="form-grid">
        <label className="field">
          <span>Name</span>
          <input
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            required
            maxLength={100}
          />
        </label>
        <label className="field">
          <span>Category</span>
          <input
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            required
            maxLength={100}
          />
        </label>
        <label className="field">
          <span>Price</span>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={form.price}
            onChange={(e) => set('price', Number(e.target.value))}
            required
          />
        </label>
        <label className="field">
          <span>Stock</span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={(e) => set('stock', Number(e.target.value))}
            required
          />
        </label>
        <label className="field span-2">
          <span>Image URL</span>
          <div className="image-field">
            <input
              type="url"
              placeholder="https://images.unsplash.com/photo-…"
              value={form.imageUrl}
              onChange={(e) => set('imageUrl', e.target.value)}
              maxLength={500}
            />
            <ProductImage src={form.imageUrl} name={form.name || '?'} className="admin-thumb" />
          </div>
        </label>
        <label className="field span-2">
          <span>Description</span>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            maxLength={1000}
          />
        </label>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : product ? 'Save changes' : 'Create product'}
        </button>
      </div>
    </form>
  )
}

/* ---------- Orders ---------- */

// Mirrors the transitions allowed by OrderService.updateOrderStatus.
const NEXT_STATUSES = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
}

const FILTERS = ['ALL', 'PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']

function OrdersAdmin() {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('ALL')
  const [busy, setBusy] = useState(null)

  const load = useCallback(() => {
    api
      .allOrders()
      .then((list) => setOrders([...list].sort((a, b) => b.orderId - a.orderId)))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  useEffect(load, [load])

  const changeStatus = async (order, status) => {
    if (status === 'CANCELLED' && !confirm(`Cancel order #${order.orderId} and restore stock?`))
      return
    setBusy(order.orderId)
    setError(null)
    try {
      const updated = await api.updateOrderStatus(order.orderId, status)
      setOrders(
        (current) =>
          current?.map((o) => (o.orderId === order.orderId ? { ...o, ...updated } : o)) ?? null,
      )
    } catch (err) {
      setError(errorMessage(err))
      load()
    } finally {
      setBusy(null)
    }
  }

  const visible = orders?.filter((o) => filter === 'ALL' || o.status === filter) ?? []

  return (
    <div>
      <div className="section-head">
        <div className="chips">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`chip ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
              {orders && (
                <span className="chip-count">
                  {f === 'ALL' ? orders.length : orders.filter((o) => o.status === f).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {!orders && !error && <div className="spinner" aria-label="Loading" />}
      {orders && visible.length === 0 && <div className="empty">No orders here.</div>}

      <div className="stack">
        {visible.map((order) => (
          <OrderCard
            key={order.orderId}
            order={order}
            actions={NEXT_STATUSES[order.status].map((status) => (
              <button
                key={status}
                className={`btn ${status === 'CANCELLED' ? 'btn-ghost btn-danger' : ''}`}
                disabled={busy !== null}
                onClick={() => changeStatus(order, status)}
              >
                {status === 'CANCELLED'
                  ? 'Cancel'
                  : `Mark ${status.charAt(0) + status.slice(1).toLowerCase()}`}
              </button>
            ))}
          />
        ))}
      </div>
    </div>
  )
}
