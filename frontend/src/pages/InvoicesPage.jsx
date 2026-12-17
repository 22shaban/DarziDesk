import { useCallback, useEffect, useState } from 'react'
import { Printer, Scissors } from 'lucide-react'
import apiClient from '../api/client'
import { StatusBadge } from '../components/ui/StatusBadge'
import { GarmentChip } from '../components/tailoring/GarmentIcons'
import { formatCurrency } from '../constants/tailoring'

const RECEIPT_FORMATS = [
  { id: 'a4', label: 'A4 Boutique' },
  { id: 'a5', label: 'A5 Compact' },
  { id: 'thermal', label: '80mm Thermal' },
]

function getLineItems(order) {
  if (order.items && order.items.length > 0) return order.items
  return [
    {
      id: order.id,
      garment_type: order.garment_type,
      fabric_source: order.fabric_source,
      fabric_name: order.fabric_name,
      fabric_meters_used: order.fabric_meters_used,
      item_price: order.total_amount,
    },
  ]
}

function InvoicesPage() {
  const [orders, setOrders] = useState([])
  const [profile, setProfile] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [receiptFormat, setReceiptFormat] = useState('a4')
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [ordRes, profRes] = await Promise.all([
        apiClient.get('/orders'),
        apiClient.get('/store-profile'),
      ])
      const list = ordRes.data.orders || []
      setOrders(list)
      setProfile(profRes.data)
      if (list.length > 0) {
        setSelectedOrder(list[0])
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const lineItems = selectedOrder ? getLineItems(selectedOrder) : []

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--dd-border)]">
        <div className="flex items-center gap-3">
          <h1 className="text-[15px] font-semibold tracking-tight">Invoices &amp; Receipts</h1>
          <span className="text-[11px] font-mono-num text-[var(--dd-muted)]">
            {orders.length} orders
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Format Switcher */}
          <div className="inline-flex border-[1.5px] border-[var(--dd-border)] rounded-[10px] bg-[var(--dd-surface)] p-0.5">
            {RECEIPT_FORMATS.map((fmt) => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => setReceiptFormat(fmt.id)}
                className={`px-2.5 py-1 rounded-[8px] text-[11px] font-bold transition-colors ${
                  receiptFormat === fmt.id
                    ? 'bg-[var(--dd-butter)] text-[#18181B] border border-[#18181B]'
                    : 'text-[var(--dd-muted)] hover:text-[var(--dd-ink)]'
                }`}
              >
                {fmt.label}
              </button>
            ))}
          </div>

          {selectedOrder && (
            <button
              type="button"
              onClick={() => window.print()}
              className="dd-btn-primary h-7 px-3 inline-flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print Invoice</span>
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="dd-surface p-10 text-center text-xs text-[var(--dd-muted)]">
          Loading invoices...
        </div>
      ) : (
        <div className="grid grid-cols-12 gap-4">
          {/* Order selector list */}
          <div className="no-print col-span-4 dd-surface p-4 space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--dd-muted)] mb-2">
              Select Order
            </div>
            <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
              {orders.map((o) => {
                const isSelected = selectedOrder?.id === o.id
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setSelectedOrder(o)}
                    className={`w-full text-left p-3 rounded-[12px] border-[1.5px] transition-colors ${
                      isSelected
                        ? 'border-[#18181B] bg-[var(--dd-butter)] text-[#18181B]'
                        : 'border-[var(--dd-border)] hover:bg-[var(--dd-tint)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono-num text-xs font-bold">{o.order_number}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <div className="text-xs font-semibold mb-1.5">{o.customer_name}</div>
                    <div className="flex items-center justify-between gap-2">
                      <GarmentChip type={o.garment_type} />
                      <span className="font-mono-num text-[11.5px] font-bold">
                        {formatCurrency(o.total_amount)}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Printable Receipt Area */}
          <div className="col-span-8">
            {!selectedOrder ? (
              <div className="dd-surface p-12 text-center text-xs text-[var(--dd-muted)]">
                No orders available to generate an invoice.
              </div>
            ) : receiptFormat === 'thermal' ? (
              /* 80mm Thermal Monospace Receipt */
              <div className="invoice-print-sheet thermal-80mm dd-surface max-w-[302px] mx-auto p-5 font-mono-num text-[11px] leading-relaxed">
                <div className="text-center pb-3 border-b border-dashed border-[var(--dd-border-strong)]">
                  <div className="text-sm font-bold uppercase tracking-wider">
                    {profile?.shop_name || "Royal Men's Tailor"}
                  </div>
                  {profile?.address && (
                    <div className="text-[10px] opacity-75 mt-0.5">{profile.address}</div>
                  )}
                  {profile?.phone && (
                    <div className="text-[10px] opacity-75">{profile.phone}</div>
                  )}
                </div>

                <div className="py-2.5 border-b border-dashed border-[var(--dd-border-strong)] space-y-0.5">
                  <div className="flex justify-between">
                    <span>ORDER:</span>
                    <span className="font-bold">#{selectedOrder.order_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CLIENT:</span>
                    <span>{selectedOrder.customer_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>DELIVERY:</span>
                    <span>{selectedOrder.delivery_date || '—'}</span>
                  </div>
                </div>

                <div className="py-2.5 border-b border-dashed border-[var(--dd-border-strong)] space-y-1.5">
                  <div className="flex justify-between font-bold text-[10px] uppercase">
                    <span>ITEM</span>
                    <span>AMT</span>
                  </div>
                  {lineItems.map((it, idx) => (
                    <div key={it.id || idx} className="flex justify-between gap-2">
                      <span className="truncate">
                        {it.garment_type}
                        {it.fabric_name ? ` (${it.fabric_name})` : ''}
                      </span>
                      <span className="shrink-0">{formatCurrency(it.item_price)}</span>
                    </div>
                  ))}
                </div>

                <div className="py-2.5 border-b border-dashed border-[var(--dd-border-strong)] space-y-1">
                  <div className="flex justify-between">
                    <span>TOTAL</span>
                    <span className="font-bold">{formatCurrency(selectedOrder.total_amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ADVANCE</span>
                    <span>{formatCurrency(selectedOrder.advance_payment)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold pt-1">
                    <span>BALANCE DUE</span>
                    <span>{formatCurrency(selectedOrder.remaining_amount)}</span>
                  </div>
                </div>

                <div className="pt-3 text-center text-[10px] uppercase tracking-wider opacity-75">
                  Thank you for your patronage
                </div>
              </div>
            ) : (
              /* A4 Boutique or A5 Compact Receipt */
              <div
                className={`invoice-print-sheet dd-surface ${
                  receiptFormat === 'a5' ? 'a5-compact max-w-[560px] mx-auto p-6' : 'p-8'
                }`}
              >
                <div
                  className={`flex items-start justify-between border-b border-[var(--dd-border)] ${
                    receiptFormat === 'a5' ? 'pb-4 mb-4' : 'pb-6 mb-6'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    {profile?.logo_url ? (
                      <img
                        src={profile.logo_url}
                        alt={profile.shop_name}
                        className="w-11 h-11 object-contain"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-[var(--dd-ink)] text-[var(--dd-canvas)] flex items-center justify-center">
                        <Scissors className="w-4 h-4" />
                      </div>
                    )}
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--dd-muted)] mb-0.5">
                        Bespoke Atelier · {receiptFormat === 'a5' ? 'A5' : 'A4'}
                      </div>
                      <h2 className="font-display text-2xl font-bold">
                        {profile?.shop_name || "Royal Men's Tailor"}
                      </h2>
                      <div className="text-xs text-[var(--dd-muted)]">
                        {profile?.address || 'Shop Address'}
                      </div>
                      <div className="font-mono-num text-xs text-[var(--dd-muted)]">
                        {profile?.phone}
                        {profile?.email ? ` · ${profile.email}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--dd-muted)]">
                      Invoice
                    </div>
                    <div className="font-mono-num text-xl font-bold mt-0.5">
                      #{selectedOrder.order_number}
                    </div>
                    <div className="font-mono-num text-xs text-[var(--dd-muted)] mt-1">
                      Delivery: {selectedOrder.delivery_date || '—'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--dd-muted)] mb-1">
                      Billed To
                    </div>
                    <div className="text-sm font-semibold">{selectedOrder.customer_name}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--dd-muted)] mb-1">
                      Assigned Tailor
                    </div>
                    <div className="text-sm font-medium">
                      {selectedOrder.employee_name || 'Shop Master'}
                    </div>
                  </div>
                </div>

                <table className="w-full text-left border-collapse mb-6">
                  <thead>
                    <tr className="border-y border-[var(--dd-border)] text-[11px] font-semibold uppercase tracking-wider text-[var(--dd-muted)]">
                      <th className="py-2.5">Garment</th>
                      <th className="py-2.5">Fabric Source</th>
                      <th className="py-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--dd-border)] text-xs">
                    {lineItems.map((it, idx) => (
                      <tr key={it.id || idx}>
                        <td className="py-3 font-semibold">{it.garment_type}</td>
                        <td className="py-3 text-[var(--dd-muted)]">
                          {it.fabric_source}
                          {it.fabric_name
                            ? ` — ${it.fabric_name} (${it.fabric_meters_used}m)`
                            : ''}
                        </td>
                        <td className="py-3 text-right font-mono-num font-semibold">
                          {formatCurrency(it.item_price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex justify-end">
                  <div className="w-64 space-y-2 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-[var(--dd-border)]">
                      <span className="text-[var(--dd-muted)]">Total Amount</span>
                      <span className="font-mono-num font-semibold">
                        {formatCurrency(selectedOrder.total_amount)}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-[var(--dd-border)]">
                      <span className="text-[var(--dd-muted)]">Advance Paid</span>
                      <span className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(selectedOrder.advance_payment)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="font-bold">Balance Due</span>
                      <span className="font-mono-num text-base font-bold">
                        {formatCurrency(selectedOrder.remaining_amount)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-[var(--dd-border)] flex items-center justify-between text-[11px] text-[var(--dd-muted)]">
                  <span>Thank you for your patronage.</span>
                  <span>{profile?.shop_name || "Royal Men's Tailor"}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default InvoicesPage
