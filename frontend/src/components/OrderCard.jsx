import { formatDate, formatPrice } from '../format'
import ProductImage from './ProductImage'
import StatusBadge from './StatusBadge'

export default function OrderCard({ order, actions }) {
  return (
    <article className="card order">
      <header className="order-head">
        <div>
          <strong>Order #{order.orderId}</strong>
          <span className="muted"> · {formatDate(order.createdAt)}</span>
        </div>
        <StatusBadge status={order.status} />
      </header>
      <ul className="order-items">
        {order.items.map((item) => (
          <li key={item.productId}>
            <ProductImage
              src={item.imageUrl}
              name={item.productName}
              size={120}
              className="order-thumb"
            />
            <span className="order-item-name">
              {item.productName} <span className="muted">× {item.quantity}</span>
            </span>
            <span>{formatPrice(item.subtotal)}</span>
          </li>
        ))}
      </ul>
      <footer className="order-foot">
        <span>
          Total <strong>{formatPrice(order.totalAmount)}</strong>
        </span>
        {actions && <div className="order-actions">{actions}</div>}
      </footer>
    </article>
  )
}
