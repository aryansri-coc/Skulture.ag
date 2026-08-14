'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { Save, Loader2, Plus, Trash2, Ticket, Check, X, AlertTriangle } from 'lucide-react'
import { api } from '@/lib/api'

interface Coupon {
  id: string
  code: string
  discountType: 'PERCENTAGE' | 'FIXED'
  discountValue: number
  maxDiscountAmount: number | null
  minOrderAmount: number
  startDate: string
  endDate: string | null
  usageLimit: number | null
  usedCount: number
  isActive: boolean
  createdAt: string
}

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // New Coupon Form State
  const [form, setForm] = useState({
    code: '',
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED',
    discountValue: '',
    maxDiscountAmount: '',
    minOrderAmount: '',
    startDate: '',
    endDate: '',
    usageLimit: '',
  })

  const fetchCoupons = async () => {
    setIsLoading(true)
    try {
      const res = await api.get('/admin/coupons')
      if (res.data?.success && res.data?.data) {
        setCoupons(res.data.data)
      }
    } catch (err) {
      console.error('Error fetching coupons:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCoupons()
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSuccessMsg(null)
    setErrorMsg(null)

    try {
      const payload = {
        code: form.code.toUpperCase().trim(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : undefined,
        minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : undefined,
        startDate: form.startDate ? new Date(form.startDate).toISOString() : undefined,
        endDate: form.endDate ? new Date(form.endDate).toISOString() : undefined,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
      }

      const res = await api.post('/admin/coupons', payload)
      if (res.data?.success) {
        setSuccessMsg('Coupon created successfully!')
        setForm({
          code: '',
          discountType: 'PERCENTAGE',
          discountValue: '',
          maxDiscountAmount: '',
          minOrderAmount: '',
          startDate: '',
          endDate: '',
          usageLimit: '',
        })
        fetchCoupons()
      }
    } catch (err: any) {
      console.error(err)
      setErrorMsg(err.response?.data?.message || 'Failed to create coupon.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeactivate = async (id: string) => {
    if (!confirm('Are you sure you want to deactivate this coupon?')) return
    try {
      const res = await api.delete(`/admin/coupons/${id}`)
      if (res.data?.success) {
        setSuccessMsg('Coupon deactivated successfully!')
        fetchCoupons()
      }
    } catch (err: any) {
      console.error(err)
      setErrorMsg(err.response?.data?.message || 'Failed to deactivate coupon.')
    }
  }

  return (
    <AdminLayout title="Coupon Code Management">
      <div className="space-y-8">
        
        {/* Alerts */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-500 text-xs font-bold"
            >
              {successMsg}
            </motion.div>
          )}
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-bold"
            >
              {errorMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Create Coupon Form */}
          <div className="bg-card border border-border rounded-xl p-6 h-fit space-y-4">
            <h3 className="font-bold text-base text-primary-text border-b border-border pb-3 flex items-center gap-2">
              <Ticket className="w-5 h-5 text-primary" /> Create New Coupon
            </h3>

            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Coupon Code</label>
                <input
                  type="text"
                  name="code"
                  required
                  placeholder="e.g. SAVE20"
                  value={form.code}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs uppercase font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Discount Type</label>
                  <select
                    name="discountType"
                    value={form.discountType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Value</label>
                  <input
                    type="number"
                    name="discountValue"
                    required
                    min={0}
                    placeholder="e.g. 20"
                    value={form.discountValue}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Max Discount (₹)</label>
                  <input
                    type="number"
                    name="maxDiscountAmount"
                    min={0}
                    placeholder="e.g. 200 (optional)"
                    value={form.maxDiscountAmount}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    name="minOrderAmount"
                    min={0}
                    placeholder="e.g. 500"
                    value={form.minOrderAmount}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Start Date</label>
                  <input
                    type="datetime-local"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">End Date</label>
                  <input
                    type="datetime-local"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Usage Limit</label>
                <input
                  type="number"
                  name="usageLimit"
                  min={1}
                  placeholder="e.g. 100 times total (optional)"
                  value={form.usageLimit}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary hover:bg-primary/95 text-white font-bold rounded-lg smooth-transition uppercase text-xs tracking-wider cursor-pointer shadow disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Create Coupon
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Coupon List */}
          <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-bold text-base text-primary-text border-b border-border pb-3">Active Coupons</h3>

            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : coupons.length === 0 ? (
              <p className="text-secondary-text text-sm py-8 text-center">No coupons created yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-muted-text uppercase tracking-wider font-bold">
                      <th className="py-3 px-2">Code</th>
                      <th className="py-3 px-2">Discount</th>
                      <th className="py-3 px-2">Limits</th>
                      <th className="py-3 px-2">Usage</th>
                      <th className="py-3 px-2">Status</th>
                      <th className="py-3 px-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {coupons.map((coupon) => {
                      const isExpired = coupon.endDate && new Date(coupon.endDate) < new Date()
                      const isLimitReached = coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit
                      const isStatusActive = coupon.isActive && !isExpired && !isLimitReached

                      return (
                        <tr key={coupon.id} className="hover:bg-secondary/40 transition-colors">
                          <td className="py-3 px-2 font-bold text-primary-text uppercase">{coupon.code}</td>
                          <td className="py-3 px-2">
                            {coupon.discountType === 'PERCENTAGE'
                              ? `${coupon.discountValue}% off`
                              : `₹${coupon.discountValue} off`}
                            {coupon.maxDiscountAmount && ` (Max ₹${coupon.maxDiscountAmount})`}
                          </td>
                          <td className="py-3 px-2 text-secondary-text">
                            Min Order: ₹{coupon.minOrderAmount}
                            {coupon.endDate && (
                              <div className="text-[10px] text-muted-text mt-0.5">
                                Exp: {new Date(coupon.endDate).toLocaleDateString()}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-2">
                            {coupon.usedCount}
                            {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ' (Unlimited)'}
                          </td>
                          <td className="py-3 px-2">
                            {isStatusActive ? (
                              <span className="text-[9px] bg-green-500/10 text-green-500 px-2 py-0.5 rounded font-bold uppercase">Active</span>
                            ) : (
                              <span className="text-[9px] bg-red-500/10 text-red-500 px-2 py-0.5 rounded font-bold uppercase">
                                {isExpired ? 'Expired' : isLimitReached ? 'Limit Reached' : 'Inactive'}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-2">
                            {coupon.isActive ? (
                              <button
                                onClick={() => handleDeactivate(coupon.id)}
                                className="text-red-500 hover:text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Deactivate
                              </button>
                            ) : (
                              <span className="text-muted-text">Disabled</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>
    </AdminLayout>
  )
}
