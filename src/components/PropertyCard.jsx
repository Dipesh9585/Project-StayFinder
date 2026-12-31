
import { Link } from 'react-router-dom'
import {
  MapPin,
  Star,
  Heart,
  BadgeCheck
} from 'lucide-react'
import { useState } from 'react'
import { getPropertyImage } from '../utils/propertyImages'

export default function PropertyCard({ property }) {
  const [saved, setSaved] = useState(false)

  const assignedImage = getPropertyImage(property.id)

  const [imageSrc, setImageSrc] = useState(
    property.image || assignedImage
  )

  const handleImageError = () => {
    if (imageSrc !== assignedImage) {
      setImageSrc(assignedImage)
    }
  }

  return (
    <article className="property-card">
      <div className="property-image-wrap">
        <img
          className="property-image"
          src={imageSrc}
          alt={`${property.name} room`}
          loading="lazy"
          onError={handleImageError}
        />

        <span className="image-label">
          {property.type || 'PG'}
        </span>

        <button
          className={`save-btn ${saved ? 'saved' : ''}`}
          aria-label={saved ? 'Remove saved property' : 'Save property'}
          onClick={() => setSaved(!saved)}
          type="button"
        >
          <Heart
            size={18}
            fill={saved ? 'currentColor' : 'none'}
          />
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
          {property.area}
          {property.city ? `, ${property.city}` : ''}
        </p>

        <div className="property-meta">
          {property.rating ? (
            <span>
              <Star size={14} fill="currentColor" />
              {property.rating}
              <small> ({property.reviews || 0})</small>
            </span>
          ) : (
            <span>New listing</span>
          )}

          <span>{property.sharing || 'Sharing available'}</span>
        </div>

        <div className="tag-row">
          {(property.tags || []).slice(0, 3).map((tag, index) => (
            <span
              className="mini-tag"
              key={`${tag}-${index}`}
            >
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

          <Link
            to={`/property/${property.id}`}
            className="text-link"
          >
            View details <span>↗</span>
          </Link>
        </div>
      </div>
    </article>
  )
}
