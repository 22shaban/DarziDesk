export const GARMENT_TYPES = ['Shirt', 'Suit', 'Blazer', 'Kurta', 'Sherwani']

export const FABRIC_SOURCES = ['Customer Fabric', 'Shop Fabric']

export const ORDER_STATUSES = [
  'New',
  'Measurements',
  'Cutting',
  'Stitching',
  'Quality Check',
  'Ready',
  'Delivered',
]

export const STATUS_BADGE_MAP = {
  New: 'info',
  Measurements: 'info',
  Cutting: 'info',
  Stitching: 'warning',
  'Quality Check': 'warning',
  Ready: 'success',
  Delivered: 'success',
}

export const MEASUREMENT_TEMPLATES = {
  Shirt: ['chest', 'waist', 'shoulder', 'sleeve', 'length', 'neck', 'collar'],
  Suit: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'length', 'neck'],
  Blazer: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'length'],
  Kurta: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'length', 'neck', 'collar'],
  Sherwani: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'length', 'neck', 'collar'],
}

export function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`
}
