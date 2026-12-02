import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../format'
import ProductImage from '../components/ProductImage'
import { CheckIcon, PlusIcon, ReturnIcon, ShieldIcon, TruckIcon } from '../components/Icons'

const SORTS = [
  { value: 'createdAt,desc', label: 'Newest' },
  { value: 'price,asc', label: 'Price: low to high' },
  { value: 'price,desc', label: 'Price: high to low' },
  { value: 'name,asc', label: 'Name: A–Z' },
]
const CATEGORIES = ['electronics', 'fashion', 'home', 'books', 'sports']
const PAGE_SIZE = 12

export default function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const page = Number(params.get('page') ?? 0)
  const sort = params.get('sort') ?? SORTS[0].value
  const category = params.get('category') ?? ''

  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    api
      .products({ page, size: PAGE_SIZE, sort, category: category || undefined })
      .then((result) => {
        if (!cancelled) {
          setData(result)
          setError(null)
        }
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
    return () => {
      cancelled = true
    }
  }, [page, sort, category])

  const updateParams = (changes) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') next.delete(key)
      else next.set(key, value)
    }
    setParams(next)
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">New season · Free delivery over ₹999</span>
          <h1>
            Everyday essentials,
            <br />
            <span className="gradient-text">beautifully made.</span>
          </h1>
          <p>
            Headphones, home goods, books and more, picked for quality and delivered fast. Add to
            cart, check out in seconds and track every order.
          </p>
          <a href="#catalogue" className="btn btn-light btn-lg">
            Shop the collection
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=520&h=520&fit=crop&auto=format&q=75" alt="" />
          <img src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=360&h=360&fit=crop&auto=format&q=75" alt="" />
          <img src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=360&h=360&fit=crop&auto=format&q=75" alt="" />
        </div>
      </section>

      <section className="perks">
        <div>
          <TruckIcon /> <span>Fast, tracked delivery</span>
        </div>
        <div>
          <ReturnIcon /> <span>Cancel any confirmed order</span>
        </div>
        <div>
          <ShieldIcon /> <span>Secure JWT checkout</span>
        </div>
      </section>

      <section id="catalogue" className="catalogue">
        <div className="catalogue-head">
          <div>
            <h2>{category ? capitalize(category) : 'All products'}</h2>
            {data && (
              <p className="muted">
                {data.totalElements} item{data.totalElements === 1 ? '' : 's'}
              </p>
            )}
          </div>
          <select
            className="select"
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value, page: null })}
            aria-label="Sort products"
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="pills" role="tablist" aria-label="Categories">
          <button
            className={`pill ${category === '' ? 'active' : ''}`}
            onClick={() => updateParams({ category: null, page: null })}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`pill ${category === c ? 'active' : ''}`}
              onClick={() => updateParams({ category: c, page: null })}
            >
              {capitalize(c)}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {!data && !error && <SkeletonGrid />}
        {data && data.content.length === 0 && (
          <div className="empty">Nothing here yet. Try another category.</div>
        )}

        {data && data.content.length > 0 && (
          <>
            <div className="grid">
              {data.content.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            {data.totalPages > 1 && (
              <div className="pagination">
                <button
                  className="btn"
                  disabled={page === 0}
                  onClick={() => updateParams({ page: String(page - 1) })}
                >
                  ← Previous
                </button>
                <span className="muted">
                  Page {page + 1} of {data.totalPages}
                </span>
                <button
                  className="btn"
                  disabled={page + 1 >= data.totalPages}
                  onClick={() => updateParams({ page: String(page + 1) })}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)

function SkeletonGrid() {
  return (
    <div className="grid" aria-label="Loading">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="product-card skeleton">
          <div className="skeleton-img" />
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
      ))}
    </div>
  )
}

function ProductCard({ product }) {
  const { add } = useCart()
  const [state, setState] = useState('idle')
  const [error, setError] = useState(null)
  const outOfStock = product.stock <= 0
  const lowStock = !outOfStock && product.stock < 10

  const handleAdd = async (event) => {
    event.preventDefault()
    setState('adding')
    setError(null)
    try {
      await add(product.id, 1)
      setState('added')
      setTimeout(() => setState('idle'), 1500)
    } catch (err) {
      setState('idle')
      setError(errorMessage(err))
    }
  }

  return (
    <Link to={`/products/${product.id}`} className="product-card">
      <div className="product-media">
        <ProductImage src={product.imageUrl} name={product.name} size={500} />
        <span className="chip">{product.category}</span>
        {outOfStock && <span className="stock-flag out">Sold out</span>}
        {lowStock && <span className="stock-flag">Only {product.stock} left</span>}
        <button
          className={`quick-add ${state === 'added' ? 'done' : ''}`}
          disabled={outOfStock || state === 'adding'}
          onClick={handleAdd}
          aria-label={`Add ${product.name} to cart`}
          title="Add to cart"
        >
          {state === 'added' ? <CheckIcon /> : <PlusIcon />}
        </button>
      </div>
      <div className="product-body">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">{product.description}</p>
        <div className="product-meta">
          <strong className="price">{formatPrice(product.price)}</strong>
          {state === 'added' && <span className="added-note">Added to cart</span>}
        </div>
        {error && <p className="error-text">{error}</p>}
      </div>
    </Link>
  )
}
