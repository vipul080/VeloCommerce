import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../format'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { add } = useCart()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState(null)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    api
      .product(Number(id))
      .then(setProduct)
      .catch((err) => setError(errorMessage(err)))
  }, [id])

  if (error)
    return (
      <div>
        <Link to="/" className="back">
          ← Back to shop
        </Link>
        <div className="alert alert-error">{error}</div>
      </div>
    )
  if (!product) return <div className="spinner" aria-label="Loading" />

  const outOfStock = product.stock <= 0

  const handleAdd = async () => {
    setAdding(true)
    setMessage(null)
    try {
      await add(product.id, quantity)
      setMessage({ kind: 'ok', text: `Added ${quantity} × ${product.name} to your cart.` })
    } catch (err) {
      setMessage({ kind: 'error', text: errorMessage(err) })
    } finally {
      setAdding(false)
    }
  }

  return (
    <div>
      <Link to="/" className="back">
        ← Back to shop
      </Link>
      <div className="card detail">
        <div className="detail-thumb">
          <span>{product.name.charAt(0).toUpperCase()}</span>
        </div>
        <div className="detail-body">
          <span className="tag">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="price big">{formatPrice(product.price)}</p>
          <p className="description">{product.description || 'No description provided.'}</p>
          <p className={outOfStock ? 'stock out' : 'stock'}>
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </p>

          {message && (
            <div className={`alert ${message.kind === 'ok' ? 'alert-ok' : 'alert-error'}`}>
              {message.text} {message.kind === 'ok' && <Link to="/cart">View cart →</Link>}
            </div>
          )}

          <div className="buy-row">
            <div className="qty">
              <button
                className="btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                className="btn"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button className="btn btn-primary" disabled={outOfStock || adding} onClick={handleAdd}>
              {adding ? 'Adding…' : 'Add to cart'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
