
const PROPERTY_IMAGES = {
  // RKD'S boys hostel
  '43384918-7f9d-4aa7-9246-dc831b7c13f2':
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200&q=85',

  // dip
  'f99223ac-5751-41c9-9294-d4c3d22c63dd':
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200&q=85',

  // dj hostel
  'f6d14586-c316-42f0-9768-c77e1e1eead7':
    'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1200&q=85'
}

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=85'

export function getPropertyImage(propertyId) {
  return PROPERTY_IMAGES[propertyId] || DEFAULT_IMAGE
}
