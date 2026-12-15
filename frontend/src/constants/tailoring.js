export const GARMENT_TYPES = [
  'Shirt',
  'Suit',
  'Blazer',
  'Kurta',
  'Sherwani',
  'Trouser',
  'Waistcoat',
]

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

export const STATUS_COLORS = {
  New: '#38BDF8',
  Measurements: '#38BDF8',
  Cutting: '#F59E0B',
  Stitching: '#F59E0B',
  'Quality Check': '#A78BFA',
  Ready: '#10B981',
  Delivered: '#94A3B8',
}

export const MEASUREMENT_TEMPLATES = {
  Shirt: ['chest', 'waist', 'shoulder', 'sleeve', 'length', 'neck', 'collar'],
  Suit: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'length', 'neck'],
  Blazer: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'length'],
  Kurta: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'length', 'neck', 'collar'],
  Sherwani: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'length', 'neck', 'collar'],
  Trouser: ['waist', 'hip', 'length'],
  Waistcoat: ['chest', 'waist', 'shoulder', 'length'],
}

export function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`
}

export function sanitizeWhatsAppPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  if (!digits) return ''
  return digits.length === 10 ? `91${digits}` : digits
}

export function buildReadyWhatsAppUrl({
  phone,
  customerName,
  garmentType,
  orderNumber,
  shopName = "Royal Men's Tailor",
}) {
  const sanitized = sanitizeWhatsAppPhone(phone)
  if (!sanitized) return null
  const message = `Hello ${customerName}, your ${garmentType} (Order #${orderNumber}) is ready for pickup at ${shopName}.`
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`
}
