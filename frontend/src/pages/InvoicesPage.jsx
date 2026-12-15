import { useCallback, useEffect, useState } from 'react'
import { Printer, Scissors } from 'lucide-react'
import apiClient from '../api/client'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatCurrency } from '../constants/tailoring'

function InvoicesPage() {
  const [orders, setOrders] = useState([])
  const [profile, setProfile] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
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

  return (
    <div className="space-y-5">
      <div className="no-print flex items-end justify-between pb-3 border-b border-[#355342]/25 dark:border-[#D7DDD9]/15">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#355342] dark:text-[#D7DDD9]/70 mb-1">
            06 / Client Billing
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Invoices</h1>
        </div>
        {selectedOrder && (
          <button
            type="button"
            onClick={() => window.print()}
            className="sonder-btn-primary h-9 px-3.5 text-xs inline-flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print Invoice</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="sonder-card p-10 text-center text-xs opacity-60">Loading invoices...</div>
      ) : (
        <div className="grid grid-cols-12 gap-4">
          {/* Order selector list */}
          <div className="no-print col-span-4 sonder-card p-4 space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider opacity-60 mb-2">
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
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      isSelected
                        ? 'border-[#355342] bg-[#D7DDD9]/50 dark:bg-[#23362C]'
                        : 'border-[#355342]/20 hover:bg-[#F7E4E8]/40 dark:hover:bg-[#23362C]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono-num text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {o.order_number}
                      </span>
                      <StatusBadge status={o.status} />
                    </div>
                    <div className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {o.customer_name}
                    </div>
                    <div className="font-mono-num text-[11px] text-zinc-500 mt-0.5">
                      {o.garment_type} · {formatCurrency(o.total_amount)}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Printable Invoice Sheet */}
          <div className="col-span-8">
            {selectedOrder ? (
              <div className="invoice-print-sheet sonder-card p-8">
                <div className="flex items-start justify-between pb-6 mb-6 border-b border-[#355342]/25">
                  <div className="flex items-center gap-3.5">
                    {profile?.logo_url ? (
                      <img
                        src={profile.logo_url}
                        alt={profile.shop_name}
                        className="w-12 h-12 object-contain rounded-lg"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-lg bg-[#355342] text-[#F7E4E8] flex items-center justify-center">
                        <Scissors className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#355342] dark:text-[#D7DDD9]/70 mb-0.5">
                        Bespoke Atelier
                      </div>
                      <h2 className="font-display text-2xl font-bold">
                        {profile?.shop_name || "Royal Men's Tailor"}
                      </h2>
                      <div className="text-xs text-zinc-500">{profile?.address || 'Shop Address'}</div>
                      <div className="font-mono-num text-xs text-zinc-500">
                        {profile?.phone}
                        {profile?.email ? ` · ${profile.email}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                      Invoice
                    </div>
                    <div className="font-mono-num text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-0.5">
                      #{selectedOrder.order_number}
                    </div>
                    <div className="font-mono-num text-xs text-zinc-500 mt-1">
                      Delivery: {selectedOrder.delivery_date || '—'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                      Billed To
                    </div>
                    <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {selectedOrder.customer_name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                      Assigned Tailor
                    </div>
                    <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                      {selectedOrder.employee_name || 'Shop Master'}
                    </div>
                  </div>
                </div>

                <table className="w-full text-left border-collapse mb-6">
                  <thead>
                    <tr className="border-y border-zinc-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      <th className="py-2.5">Garment</th>
                      <th className="py-2.5">Fabric Source</th>
                      <th className="py-2.5">Stage</th>
                      <th className="py-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs">
                    <tr className="border-b border-zinc-200 dark:border-zinc-800">
                      <td className="py-3.5 font-semibold text-zinc-900 dark:text-zinc-100">
                        {selectedOrder.garment_type}
                      </td>
                      <td className="py-3.5 text-zinc-600 dark:text-zinc-300">
                        {selectedOrder.fabric_source}
                        {selectedOrder.fabric_name
                          ? ` — ${selectedOrder.fabric_name} (${selectedOrder.fabric_meters_used}m)`
                          : ''}
                      </td>
                      <td className="py-3.5 text-zinc-600 dark:text-zinc-300">
                        {selectedOrder.status}
                      </td>
                      <td className="py-3.5 text-right font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(selectedOrder.total_amount)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="flex justify-end">
                  <div className="w-64 space-y-2 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500">Total Amount</span>
                      <span className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(selectedOrder.total_amount)}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500">Advance Paid</span>
                      <span className="font-mono-num font-semibold text-emerald-500">
                        {formatCurrency(selectedOrder.advance_payment)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="font-bold text-zinc-900 dark:text-zinc-50">Balance Due</span>
                      <span className="font-mono-num text-base font-bold text-zinc-900 dark:text-zinc-50">
                        {formatCurrency(selectedOrder.remaining_amount)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-10 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Thank you for choosing {profile?.shop_name || "Royal Men's Tailor"}.</span>
                  <span>Handcrafted Tailoring</span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-12 text-center text-xs text-zinc-500">
                No orders available to generate an invoice.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default InvoicesPage
