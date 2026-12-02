import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../format'

const SORTS = [
  { value: 'createdAt,desc', label: 'Newest' },
  { value: 'price,asc', label: 'Price: low to high' },
  { value: 'price,desc', label: 'Price: high to low' },
  { value: 'name,asc', label: 'Name: A–Z' },
]
const PAGE_SIZE = 12

export default function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const page = Number(params.get('page') ?? 0)
  const sort = params.get('sort') ?? SORTS[0].value
  const category = params.get('category') ?? ''

  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [categoryInput, setCategoryInput] = useState(category)

  useEffect(() => {
    let cancelled = false
    setError(null)
    api
      .products({ page, size: PAGE_SIZE, sort, category: category || undefined })
      .then((result) => !cancelled && setData(result))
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

  const applyCategory = (event) => {
    event.preventDefault()
    updateParams({ category: categoryInput.trim(), page: null })
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Shop</h1>
          {data && (
            <p className="muted">
              {data.totalElements} product{data.totalElements === 1 ? '' : 's'}
              {category && (
                <>
                  {' '}
                  in <strong>{category}</strong>
                </>
              )}
            </p>
          )}
        </div>
        <div className="toolbar">
          <form onSubmit={applyCategory} className="inline-form">
            <input
              placeholder="Filter by category"
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value)}
            />
            <button className="btn">Apply</button>
            {category && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setCategoryInput('')
                  updateParams({ category: null, page: null })
                }}
              >
                Clear
              </button>
            )}
          </form>
          <select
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
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <div className="spinner" aria-label="Loading" />}
      {data && data.content.length === 0 && (
        <div className="empty">No products found{category ? ` in "${category}"` : ''}.</div>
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
  )
}

function ProductCard({ product }) {
  const { add } = useCart()
  const [state, setState] = useState('idle')
  const outOfStock = product.stock <= 0

  const handleAdd = async () => {
    setState('adding')
    try {
      await add(product.id, 1)
      setState('added')
      setTimeout(() => setState('idle'), 1500)
    } catch (err) {
      setState(errorMessage(err))
    }
  }

  const failed = !['idle', 'adding', 'added'].includes(state)

  return (
    <article className="card product-card">
      <Link to={`/products/${product.id}`} className="product-thumb">
        <span>{product.name.charAt(0).toUpperCase()}</span>
      </Link>
      <div className="product-body">
        <span className="tag">{product.category}</span>
        <Link to={`/products/${product.id}`} className="product-name">
          {product.name}
        </Link>
        <div className="product-meta">
          <strong className="price">{formatPrice(product.price)}</strong>
          <span className={outOfStock ? 'stock out' : 'stock'}>
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        </div>
        <button
          className="btn btn-primary btn-block"
          disabled={outOfStock || state === 'adding'}
          onClick={handleAdd}
        >
          {state === 'adding' ? 'Adding…' : state === 'added' ? 'Added ✓' : 'Add to cart'}
        </button>
        {failed && <p className="error-text">{state}</p>}
      </div>
    </article>
  )
}
