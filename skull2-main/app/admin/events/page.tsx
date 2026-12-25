'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { Plus, X, Loader2, Info, Edit2, Trash2, Upload, Calendar, Search, Ticket, Megaphone, Settings } from 'lucide-react'
import api from '@/lib/api'

export default function AdminEvents() {
  const [activeTab, setActiveTab] = useState<'events' | 'coupons' | 'announcements'>('events')
  
  // ==========================================
  // Tab 1: Promo Events States & Logic
  // ==========================================
  const [events, setEvents] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [productSearch, setProductSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    bannerUrl: '',
    startDate: '',
    endDate: '',
    isActive: true,
    discountPercentage: 0,
    themeColor: '#EF4444',
    productIds: [] as string[]
  })

  const [isUploading, setIsUploading] = useState(false)
  const [isDragActive, setIsDragActive] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const fetchEventsAndProducts = async () => {
    setIsLoading(true)
    try {
      const [eventsRes, productsRes, categoriesRes] = await Promise.all([
        api.get('/admin/events'),
        api.get('/products'),
        api.get('/categories')
      ])
      setEvents(eventsRes.data?.data || [])
      setProducts(productsRes.data?.data || [])
      setCategories(categoriesRes.data?.data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchEventsAndProducts()
    fetchAnnouncement()
    fetchCoupons()
  }, [])

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true)
    } else if (e.type === 'dragleave') {
      setIsDragActive(false)
    }
  }

  const uploadFile = async (file: File) => {
    try {
      setIsUploading(true)
      const uploadFormData = new FormData()
      uploadFormData.append('file', file)
      
      const res = await api.post('/upload/product-image', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      if (res.data?.success && res.data?.data?.url) {
        setFormData(prev => ({ ...prev, bannerUrl: res.data.data.url }))
      } else {
        alert('Upload failed')
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error uploading file')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
    
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    
    if (!file.type.startsWith('image/')) {
      alert('Only image files are allowed')
      return
    }
    
    await uploadFile(file)
  }

  const openAddModal = () => {
    setSelectedEvent(null)
    setFormData({
      title: '',
      description: '',
      bannerUrl: '',
      startDate: '',
      endDate: '',
      isActive: true,
      discountPercentage: 0,
      themeColor: '#EF4444',
      productIds: []
    })
    setProductSearch('')
    setCategoryFilter('')
    setIsModalOpen(true)
  }

  const openEditModal = (event: any) => {
    setSelectedEvent(event)
    
    const formatDateTime = (dateStr: string) => {
      const d = new Date(dateStr)
      const pad = (num: number) => String(num).padStart(2, '0')
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    }

    setFormData({
      title: event.title,
      description: event.description || '',
      bannerUrl: event.bannerUrl || '',
      startDate: formatDateTime(event.startDate),
      endDate: formatDateTime(event.endDate),
      isActive: event.isActive ?? true,
      discountPercentage: event.discountPercentage || 0,
      themeColor: event.themeColor || '#EF4444',
      productIds: event.products?.map((p: any) => p.id) || []
    })
    setProductSearch('')
    setCategoryFilter('')
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      try {
        await api.delete(`/admin/events/${id}`)
        fetchEventsAndProducts()
      } catch (error) {
        alert('Failed to delete event')
      }
    }
  }

  const handleProductToggle = (prodId: string) => {
    setFormData(prev => {
      const exists = prev.productIds.includes(prodId)
      if (exists) {
        return { ...prev, productIds: prev.productIds.filter(id => id !== prodId) }
      } else {
        return { ...prev, productIds: [...prev.productIds, prodId] }
      }
    })
  }

  const handleSelectAllCategoryProducts = (catId: string) => {
    if (!catId) return
    const categoryProductIds = products
      .filter((prod: any) => prod.category?.id === catId)
      .map((prod: any) => prod.id)
    
    setFormData(prev => {
      const uniqueIds = Array.from(new Set([...prev.productIds, ...categoryProductIds]))
      return { ...prev, productIds: uniqueIds }
    })
  }

  const handleDeselectAllCategoryProducts = (catId: string) => {
    if (!catId) return
    const categoryProductIds = products
      .filter((prod: any) => prod.category?.id === catId)
      .map((prod: any) => prod.id)
    
    setFormData(prev => ({
      ...prev,
      productIds: prev.productIds.filter(id => !categoryProductIds.includes(id))
    }))
  }

  const filteredProducts = products.filter((prod: any) => {
    const matchesSearch = prod.name.toLowerCase().includes(productSearch.toLowerCase())
    const matchesCategory = categoryFilter ? prod.category?.id === categoryFilter : true
    return matchesSearch && matchesCategory
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      if (selectedEvent) {
        await api.patch(`/admin/events/${selectedEvent.id}`, formData)
      } else {
        await api.post('/admin/events', formData)
      }
      setIsModalOpen(false)
      fetchEventsAndProducts()
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save event.')
    } finally {
      setSubmitting(false)
    }
  }

  // ==========================================
  // Tab 2: Coupon Codes States & Logic
  // ==========================================
  const [coupons, setCoupons] = useState<any[]>([])
  const [isCouponsLoading, setIsCouponsLoading] = useState(false)
  const [isCouponSubmitting, setIsCouponSubmitting] = useState(false)
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)

  const [couponForm, setCouponForm] = useState({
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
    setIsCouponsLoading(true)
    try {
      const res = await api.get('/admin/coupons')
      if (res.data?.success && res.data?.data) {
        setCoupons(res.data.data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsCouponsLoading(false)
    }
  }

  const handleCouponInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setCouponForm(prev => ({ ...prev, [name]: value }))
  }

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCouponSubmitting(true)
    setCouponSuccess(null)
    setCouponError(null)

    try {
      const payload = {
        code: couponForm.code.toUpperCase().trim(),
        discountType: couponForm.discountType,
        discountValue: Number(couponForm.discountValue),
        maxDiscountAmount: couponForm.maxDiscountAmount ? Number(couponForm.maxDiscountAmount) : undefined,
        minOrderAmount: couponForm.minOrderAmount ? Number(couponForm.minOrderAmount) : undefined,
        startDate: couponForm.startDate ? new Date(couponForm.startDate).toISOString() : undefined,
        endDate: couponForm.endDate ? new Date(couponForm.endDate).toISOString() : undefined,
        usageLimit: couponForm.usageLimit ? Number(couponForm.usageLimit) : undefined,
      }

      const res = await api.post('/admin/coupons', payload)
      if (res.data?.success) {
        setCouponSuccess('Coupon created successfully!')
        setCouponForm({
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
      setCouponError(err.response?.data?.message || 'Failed to create coupon.')
    } finally {
      setIsCouponSubmitting(false)
    }
  }

  const handleDeactivateCoupon = async (id: string) => {
    if (!confirm('Are you sure you want to deactivate this coupon?')) return
    try {
      const res = await api.delete(`/admin/coupons/${id}`)
      if (res.data?.success) {
        setCouponSuccess('Coupon deactivated successfully!')
        fetchCoupons()
      }
    } catch (err: any) {
      console.error(err)
      setCouponError(err.response?.data?.message || 'Failed to deactivate coupon.')
    }
  }

  // ==========================================
  // Tab 3: Announcements States & Logic
  // ==========================================
  const [announcement, setAnnouncement] = useState('')
  const [isSavingAnnouncement, setIsSavingAnnouncement] = useState(false)
  const [announcementSuccess, setAnnouncementSuccess] = useState<string | null>(null)

  const fetchAnnouncement = async () => {
    try {
      const res = await api.get('/settings')
      if (res.data?.success && res.data?.data) {
        setAnnouncement(res.data.data.announcement || '')
      }
    } catch (err) {
      console.error('Error fetching settings for announcement:', err)
    }
  }

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSavingAnnouncement(true)
    setAnnouncementSuccess(null)
    try {
      const res = await api.patch('/admin/settings', {
        announcement: announcement.trim()
      })
      if (res.data?.success) {
        setAnnouncementSuccess('Announcement updated successfully!')
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update announcement.')
    } finally {
      setIsSavingAnnouncement(false)
    }
  }

  return (
    <AdminLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <h1 className="heading-2 uppercase tracking-wide">Events & Promotions</h1>
            <p className="text-xs text-muted-text uppercase tracking-widest">Manage promo events, discount coupons, and scrolling dashboard announcements</p>
          </div>
          
          {activeTab === 'events' && (
            <button 
              onClick={openAddModal}
              className="px-6 py-2.5 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 smooth-transition flex items-center gap-2 text-xs tracking-wider uppercase cursor-pointer self-start"
            >
              <Plus className="w-4 h-4" />
              Add Event
            </button>
          )}
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('events')}
            className={`px-6 py-3 text-xs font-bold uppercase tracking-wider smooth-transition border-b-2 cursor-pointer ${
              activeTab === 'events'
                ? 'border-primary text-primary'
                : 'border-transparent text-secondary-text hover:text-primary-text'
            }`}
          >
            Promo Events
          </button>
          <button
            onClick={() => setActiveTab('coupons')}
            className={`px-6 py-3 text-xs font-bold uppercase tracking-wider smooth-transition border-b-2 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'coupons'
                ? 'border-primary text-primary'
                : 'border-transparent text-secondary-text hover:text-primary-text'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            Discount Coupons
          </button>
          <button
            onClick={() => setActiveTab('announcements')}
            className={`px-6 py-3 text-xs font-bold uppercase tracking-wider smooth-transition border-b-2 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'announcements'
                ? 'border-primary text-primary'
                : 'border-transparent text-secondary-text hover:text-primary-text'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            Dashboard Announcement
          </button>
        </div>

        {/* Tab Content Rendering */}
        {activeTab === 'events' && (
          <>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-xs font-bold uppercase tracking-widest text-secondary-text">Loading events...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event: any) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card overflow-hidden border border-border bg-card/25 hover:border-primary/45 smooth-transition flex flex-col justify-between"
                  >
                    <div className="relative h-40 w-full bg-secondary/50 overflow-hidden group">
                      {event.bannerUrl ? (
                        <img 
                          src={event.bannerUrl} 
                          alt={event.title} 
                          className="w-full h-full object-cover group-hover:scale-105 smooth-transition" 
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-muted-text/30 p-4 border-b border-border/40">
                          <Upload className="w-8 h-8 mb-2" />
                          <span className="text-[10px] uppercase font-bold tracking-widest">No Banner Image</span>
                        </div>
                      )}
                      
                      <div className="absolute top-3 right-3 flex gap-2">
                        <button
                          onClick={() => openEditModal(event)}
                          className="p-2 bg-background/85 hover:bg-primary hover:text-white text-primary-text rounded-md smooth-transition cursor-pointer shadow-lg"
                          title="Edit Event"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(event.id)}
                          className="p-2 bg-background/85 hover:bg-red-600 hover:text-white text-primary-text rounded-md smooth-transition cursor-pointer shadow-lg"
                          title="Delete Event"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <h3 className="font-bold text-sm text-primary-text uppercase tracking-wide">{event.title}</h3>
                          <span className={`px-2 py-0.5 border text-[9px] uppercase font-bold tracking-wider rounded ${
                            event.isActive 
                              ? 'bg-green-500/5 text-green-400 border-green-500/20' 
                              : 'bg-red-500/5 text-red-400 border-red-500/20'
                          }`}>
                            {event.isActive ? 'Active' : 'Draft'}
                          </span>
                        </div>
                        
                        <p className="text-xs text-secondary-text line-clamp-2 leading-relaxed">{event.description}</p>
                      </div>

                      <div className="border-t border-border/40 pt-4 space-y-2 text-[10px] text-muted-text uppercase tracking-wider font-bold">
                        <div className="flex justify-between">
                          <span>Discount Applied</span>
                          <span className="text-primary font-black">{event.discountPercentage}% Off</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Duration</span>
                          <span>{new Date(event.startDate).toLocaleDateString()} - {new Date(event.endDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Products</span>
                          <span>{event.products?.length || 0} Showcase Items</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}

                {events.length === 0 && (
                  <div className="col-span-full py-16 text-center bg-card/10 border border-border/40 border-dashed rounded-xl">
                    <Calendar className="w-8 h-8 text-muted-text/30 mx-auto mb-3" />
                    <p className="text-xs font-bold uppercase tracking-widest text-secondary-text">No promo events active</p>
                    <button 
                      onClick={openAddModal} 
                      className="mt-4 px-4 py-2 bg-secondary border border-border text-primary hover:text-white hover:bg-primary smooth-transition uppercase text-[10px] font-black tracking-wider cursor-pointer"
                    >
                      Create First Event
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {activeTab === 'coupons' && (
          <div className="space-y-6">
            <AnimatePresence>
              {couponSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-500 text-xs font-bold"
                >
                  {couponSuccess}
                </motion.div>
              )}
              {couponError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-bold"
                >
                  {couponError}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Coupon Form */}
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
                      placeholder="e.g. FREEDOM26"
                      value={couponForm.code}
                      onChange={handleCouponInputChange}
                      className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs uppercase font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Type</label>
                      <select
                        name="discountType"
                        value={couponForm.discountType}
                        onChange={handleCouponInputChange}
                        className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                      >
                        <option value="PERCENTAGE">Percentage (%)</option>
                        <option value="FIXED">Fixed (₹)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Value</label>
                      <input
                        type="number"
                        name="discountValue"
                        required
                        min={0}
                        placeholder="e.g. 26"
                        value={couponForm.discountValue}
                        onChange={handleCouponInputChange}
                        className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Max Disc. (₹)</label>
                      <input
                        type="number"
                        name="maxDiscountAmount"
                        placeholder="optional"
                        value={couponForm.maxDiscountAmount}
                        onChange={handleCouponInputChange}
                        className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Min Order (₹)</label>
                      <input
                        type="number"
                        name="minOrderAmount"
                        placeholder="e.g. 100"
                        value={couponForm.minOrderAmount}
                        onChange={handleCouponInputChange}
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
                        value={couponForm.startDate}
                        onChange={handleCouponInputChange}
                        className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">End Date</label>
                      <input
                        type="datetime-local"
                        name="endDate"
                        value={couponForm.endDate}
                        onChange={handleCouponInputChange}
                        className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block mb-1">Usage Limit</label>
                    <input
                      type="number"
                      name="usageLimit"
                      placeholder="e.g. 500 (optional)"
                      value={couponForm.usageLimit}
                      onChange={handleCouponInputChange}
                      className="w-full px-3 py-2 bg-secondary border border-border focus:border-primary rounded-lg text-primary-text focus:outline-none text-xs font-bold"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isCouponSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary hover:bg-primary/95 text-white font-bold rounded-lg smooth-transition uppercase text-xs tracking-wider cursor-pointer shadow disabled:opacity-50"
                  >
                    {isCouponSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Coupon'}
                  </button>
                </form>
              </div>

              {/* Coupon List */}
              <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-base text-primary-text border-b border-border pb-3">Active Coupon Codes</h3>

                {isCouponsLoading ? (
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
                          <th className="py-3 px-2">Used</th>
                          <th className="py-3 px-2">Status</th>
                          <th className="py-3 px-2">Action</th>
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
                                {coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}% off` : `₹${coupon.discountValue} off`}
                                {coupon.maxDiscountAmount && ` (Max ₹${coupon.maxDiscountAmount})`}
                              </td>
                              <td className="py-3 px-2 text-secondary-text">
                                Min Order: ₹{coupon.minOrderAmount}
                              </td>
                              <td className="py-3 px-2">
                                {coupon.usedCount}
                                {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ' (Unlimited)'}
                              </td>
                              <td className="py-3 px-2">
                                {isStatusActive ? (
                                  <span className="text-[9px] bg-green-500/10 text-green-500 px-2 py-0.5 rounded font-bold uppercase">Active</span>
                                ) : (
                                  <span className="text-[9px] bg-red-500/10 text-red-500 px-2 py-0.5 rounded font-bold uppercase">Inactive</span>
                                )}
                              </td>
                              <td className="py-3 px-2">
                                {coupon.isActive ? (
                                  <button
                                    onClick={() => handleDeactivateCoupon(coupon.id)}
                                    className="text-red-500 hover:text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                                  >
                                    Deactivate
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
        )}

        {activeTab === 'announcements' && (
          <div className="bg-card border border-border rounded-xl p-6 max-w-2xl space-y-6">
            <h3 className="font-bold text-base text-primary-text border-b border-border pb-3 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-primary" /> Edit Scrolling Announcement
            </h3>

            {announcementSuccess && (
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-500 text-xs font-bold">
                {announcementSuccess}
              </div>
            )}

            <form onSubmit={handleSaveAnnouncement} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-secondary-text uppercase tracking-wider block">Announcement Banner Text</label>
                <textarea
                  rows={4}
                  required
                  maxLength={250}
                  placeholder="e.g. USE FREEDOM26 TO GET 26% OFF ON ALL PRODUCTS!"
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  className="w-full px-4 py-2.5 bg-secondary border border-border text-primary-text focus:outline-none focus:border-primary/50 resize-y text-xs font-semibold"
                />
                <p className="text-[9px] text-muted-text italic">
                  This text will scroll continuously on the homepage banner just below the rating stats block to capture user attention.
                </p>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingAnnouncement}
                  className="px-6 py-2.5 bg-primary text-white hover:bg-primary/95 smooth-transition uppercase tracking-widest text-[10px] font-bold flex items-center gap-2 cursor-pointer shadow"
                >
                  {isSavingAnnouncement ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" /> Save Announcement
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </motion.div>

      {/* Events Modal (original modal logic preserved) */}
      <AnimatePresence>
        {isModalOpen && (
          <div key="event-modal" className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-border w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h3 className="font-bold text-base text-primary-text uppercase tracking-wide">
                  {selectedEvent ? 'Edit Event Details' : 'Create New Event'}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-muted-text hover:text-primary-text smooth-transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-secondary-text uppercase tracking-wider">Event Title</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-2.5 bg-secondary border border-border text-primary-text focus:outline-none focus:border-primary/50"
                      placeholder="e.g. Summer Clearance Sale"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-secondary-text uppercase tracking-wider">Discount Percentage (% Off)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      value={formData.discountPercentage}
                      onChange={(e) => setFormData({ ...formData, discountPercentage: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-2.5 bg-secondary border border-border text-primary-text focus:outline-none focus:border-primary/50"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-secondary-text uppercase tracking-wider">Theme Color</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={formData.themeColor}
                      onChange={(e) => setFormData({ ...formData, themeColor: e.target.value })}
                      className="w-10 h-10 border border-border bg-secondary cursor-pointer rounded"
                    />
                    <input
                      type="text"
                      required
                      value={formData.themeColor}
                      onChange={(e) => setFormData({ ...formData, themeColor: e.target.value })}
                      className="w-full px-4 py-2.5 bg-secondary border border-border text-primary-text focus:outline-none focus:border-primary/50 font-mono text-xs uppercase"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-secondary-text uppercase tracking-wider">Description</label>
                  <textarea
                    rows={3}
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2.5 bg-secondary border border-border text-primary-text focus:outline-none focus:border-primary/50 resize-y"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-secondary-text uppercase tracking-wider">Start Date & Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-4 py-2.5 bg-secondary border border-border text-primary-text focus:outline-none focus:border-primary/50 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-secondary-text uppercase tracking-wider">End Date & Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-4 py-2.5 bg-secondary border border-border text-primary-text focus:outline-none focus:border-primary/50 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-secondary-text uppercase tracking-wider">Event Banner Image</label>
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                      isDragActive 
                        ? 'border-primary bg-primary/5' 
                        : formData.bannerUrl 
                          ? 'border-border/60 bg-secondary/20' 
                          : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {formData.bannerUrl ? (
                      <div className="space-y-3">
                        <div className="relative w-full h-32 mx-auto overflow-hidden rounded-md">
                          <img
                            src={formData.bannerUrl}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFormData(prev => ({ ...prev, bannerUrl: '' }))
                            }}
                            className="absolute top-2 right-2 p-1.5 bg-black/75 hover:bg-red-600 rounded-md text-white smooth-transition"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="py-4">
                        <Upload className="w-8 h-8 mx-auto mb-2 text-muted-text" />
                        <p className="text-xs text-secondary-text font-bold uppercase tracking-wider">Drag & Drop Banner Image here</p>
                        <p className="text-[9px] text-muted-text mt-1">Or click to select file from your system</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      id="event-banner-file"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadFile(file);
                      }}
                    />
                    <label
                      htmlFor="event-banner-file"
                      className="absolute inset-0 cursor-pointer z-0"
                    />
                  </div>
                </div>

                <div className="space-y-3 border-t border-border/40 pt-4">
                  <div>
                    <label className="block text-[10px] font-bold text-secondary-text uppercase tracking-wider">Categorize Products under Event</label>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-text" />
                      <input
                        type="text"
                        placeholder="Search product name..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 bg-secondary/20 border border-border rounded-lg text-[10px] focus:outline-none focus:border-primary text-primary-text"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="px-3 py-1.5 bg-secondary/20 border border-border rounded-lg text-[10px] focus:outline-none focus:border-primary text-primary-text font-medium cursor-pointer"
                      >
                        <option value="">All Categories</option>
                        {categories.map((cat: any) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                      {categoryFilter && (
                        <div className="flex gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleSelectAllCategoryProducts(categoryFilter)}
                            className="px-2 py-1.5 bg-primary/10 border border-primary/20 text-primary hover:bg-primary hover:text-white smooth-transition text-[9px] font-bold uppercase rounded cursor-pointer"
                          >
                            Select All
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeselectAllCategoryProducts(categoryFilter)}
                            className="px-2 py-1.5 bg-secondary hover:bg-red-600/10 border border-border text-muted-text hover:text-red-500 smooth-transition text-[9px] font-bold uppercase rounded cursor-pointer"
                          >
                            Clear All
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-secondary/10 border border-border rounded-lg">
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((prod: any) => {
                        const isChecked = formData.productIds.includes(prod.id)
                        return (
                          <label 
                            key={prod.id} 
                            className="flex items-center gap-2 px-2 py-1.5 hover:bg-secondary/40 rounded cursor-pointer smooth-transition select-none text-[10px] text-primary-text font-semibold"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleProductToggle(prod.id)}
                              className="w-3.5 h-3.5 rounded border-border bg-secondary text-primary accent-primary cursor-pointer"
                            />
                            <span className="truncate flex-1">{prod.name}</span>
                          </label>
                        )
                      })
                    ) : (
                      <div className="col-span-2 py-4 text-center text-muted-text text-[10px]">
                        No products match criteria.
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 select-none">
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-secondary-text">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="w-4 h-4 rounded border-border bg-secondary text-primary focus:ring-0 accent-primary"
                    />
                    <span>Active & Visible</span>
                  </label>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 border border-border text-primary-text hover:bg-secondary smooth-transition uppercase tracking-widest text-[10px] font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || isUploading}
                    className="px-6 py-2.5 bg-primary text-white hover:bg-primary/95 smooth-transition uppercase tracking-widest text-[10px] font-bold flex items-center gap-2 cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {selectedEvent ? 'Save Changes' : 'Create Event'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  )
}
