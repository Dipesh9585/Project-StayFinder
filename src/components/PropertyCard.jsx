import { Link } from 'react-router-dom'
import { MapPin, Star, Heart, BadgeCheck } from 'lucide-react'
import { useState } from 'react'

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=85'

export default function PropertyCard({ property }) {
  const [saved, setSaved] = useState(false)
  const [imageSrc, setImageSrc] = useState(
    property.image || DEFAULT_IMAGE
  )

  return (
    <article className="property-card">
      <div className="property-image-wrap">
        <img
          className="property-image"
          src={imageSrc}
          alt={`${property.name} room`}
          loading="lazy"
          onError={() => {
            if (imageSrc !== DEFAULT_IMAGE) {
              setImageSrc(DEFAULT_IMAGE)
            }
          }}
        />

        <span className="image-label">{property.type}</span>

        <button
          className={`save-btn ${saved ? 'saved' : ''}`}
          aria-label="Save property"
          onClick={() => setSaved(!saved)}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="property-content">
        <div className="property-title-row">
          <h3>{property.name}</h3>
          {property.verified && (
            <BadgeCheck className="verified" size={18} />
          )}
        </div>

        <p className="muted location-line">
          <MapPin size={14} />
          {property.area}, {property.city}
        </p>

        <div className="property-meta">
          {property.rating ? (
            <span>
              <Star size={14} fill="currentColor" />
              {property.rating}
              <small> ({property.reviews})</small>
            </span>
          ) : (
            <span>New listing</span>
          )}
          <span>{property.sharing}</span>
        </div>

        <div className="tag-row">
          {(property.tags || []).slice(0, 3).map((tag, index) => (
            <span className="mini-tag" key={`${tag}-${index}`}>
              {tag}
            </span>
          ))}
        </div>

        <div className="card-bottom">
          <div>
            <strong>
              ₹{Number(property.rent || 0).toLocaleString('en-IN')}
            </strong>
            <span className="muted"> / month</span>
          </div>

          <Link to={`/property/${property.id}`} className="text-link">
            View details <span>↗</span>
          </Link>
        </div>
      </div>
    </article>
  )
}
