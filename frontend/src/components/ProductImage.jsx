import { useState } from 'react'

const PALETTES = [
  ['#eef2ff', '#c7d2fe'],
  ['#fdf2f8', '#fbcfe8'],
  ['#ecfdf5', '#a7f3d0'],
  ['#fff7ed', '#fed7aa'],
  ['#f0f9ff', '#bae6fd'],
]

/** Product photo, or a tinted placeholder with the product's initial when there's no photo. */
export default function ProductImage({ src, name, className = '', size }) {
  const [failed, setFailed] = useState(false)
  const imageSrc = src && size ? src.replace(/w=\d+&h=\d+/, `w=${size}&h=${size}`) : src

  if (imageSrc && !failed) {
    return (
      <img
        className={`product-img ${className}`}
        src={imageSrc}
        alt={name}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    )
  }

  const [from, to] = PALETTES[(name?.charCodeAt(0) ?? 0) % PALETTES.length]
  return (
    <div
      className={`product-img product-img-fallback ${className}`}
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
      role="img"
      aria-label={name}
    >
      <span>{name?.charAt(0).toUpperCase()}</span>
    </div>
  )
}
