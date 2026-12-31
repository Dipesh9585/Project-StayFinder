
import { Link } from 'react-router-dom'
import {
  MapPin,
  Star,
  Heart,
  BadgeCheck
} from 'lucide-react'
import { useState } from 'react'
import { getPropertyImage } from '../utils/propertyImages'

const SECONDARY_IMAGE =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=85'

export default function PropertyCard({ property }) {
  const [saved, setSaved] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  const assignedImage = getPropertyImage(property.id)

  const uploadedImage =
    typeof property.image === 'string'
      ? property.image.trim()
      : ''

  const primaryImage = uploadedImage || assignedImage

  const [imageSrc, setImageSrc] = useState(primaryImage)

  const handleImageError = () => {
    if (imageSrc !== SECONDARY_IMAGE) {
      setImageSrc(SECONDARY_IMAGE)
    } else {
      setImageFailed(true)
    }
  }

  return (
    <article className="property-card">
      <div className="property-image-wrap">

        {!imageFailed ? (
          <img
            className="property-image"
            src={imageSrc}
            alt={`${property.name} room`}
            loading="eager"
            onError={handleImageError}
          />
        ) : (
          <div
            className="property-image"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#eef2ed',
              color: '#75817b',
              minHeight: '220px'
            }}
          >
            Property image unavailable
          </div>
        )}

        <span className="image-label">
          {property.type || 'PG'}
        </span>

        <button
          className={`save-btn ${saved ? 'saved' : ''}`}
          aria-label={
            saved ? 'Remove saved property' : 'Save property'
          }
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

          <span>
            {property.sharing || 'Sharing available'}
          </span>
        </div>

        <div className="tag-row">
          {(property.tags || []).slice(0, 3).map(
            (tag, index) => (
              <span
                className="mini-tag"
                key={`${tag}-${index}`}
              >
                {tag}
              </span>
            )
          )}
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
