import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../format'
import ProductImage from '../components/ProductImage'
import { BagIcon, ReturnIcon, ShieldIcon, TruckIcon } from '../components/Icons'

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
      <div className="page">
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
    <div className="page">
      <nav className="breadcrumb">
        <Link to="/">Shop</Link> <span>/</span>{' '}
        <Link to={`/?category=${product.category}`}>{product.category}</Link> <span>/</span>{' '}
        <span className="current">{product.name}</span>
      </nav>

      <div className="detail">
        <div className="detail-media">
          <ProductImage src={product.imageUrl} name={product.name} size={900} />
        </div>

        <div className="detail-body">
          <span className="chip static">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="price big">{formatPrice(product.price)}</p>
          <p className="description">{product.description || 'No description provided.'}</p>

          <p className={outOfStock ? 'stock out' : product.stock < 10 ? 'stock low' : 'stock'}>
            <span className="dot" />
            {outOfStock
              ? 'Out of stock'
              : product.stock < 10
                ? `Only ${product.stock} left, order soon`
                : 'In stock, ready to ship'}
          </p>

          {message && (
            <div className={`alert ${message.kind === 'ok' ? 'alert-ok' : 'alert-error'}`}>
              {message.text} {message.kind === 'ok' && <Link to="/cart">View cart →</Link>}
            </div>
          )}

          <div className="buy-row">
            <div className="qty">
              <button
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button
              className="btn btn-primary btn-lg grow"
              disabled={outOfStock || adding}
              onClick={handleAdd}
            >
              <BagIcon /> {adding ? 'Adding…' : 'Add to cart'}
            </button>
          </div>

          <ul className="assurances">
            <li>
              <TruckIcon /> Free delivery on orders over ₹999
            </li>
            <li>
              <ReturnIcon /> Cancel anytime before it ships, and stock is restored
            </li>
            <li>
              <ShieldIcon /> Secure checkout with JWT authentication
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
