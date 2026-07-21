'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import type { Product, Category, Order } from '@/lib/types'

// 1. Dashboard Metrics Hook
export const useAdminDashboardStats = () => {
  return useQuery({
    queryKey: ['admin', 'dashboard', 'stats'],
    queryFn: async () => {
      const response = await api.get<{ data: any }>('/admin/dashboard')
      return response.data.data
    },
    staleTime: 60 * 1000, // 1 minute stale time
  })
}

// 2. Product Management Hooks
export const useAdminProducts = () => {
  return useQuery({
    queryKey: ['admin', 'products'],
    queryFn: async () => {
      const response = await api.get<{ data: Product[] }>('/products', {
        params: { showInactive: true, limit: 1000 }
      })
      return response.data.data || []
    },
    staleTime: 5 * 60 * 1000,
  })
}

export const useCreateProduct = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (productData: any) => {
      const response = await api.post<{ data: Product }>('/admin/products', productData)
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

export const useUpdateProduct = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await api.patch<{ data: Product }>(`/admin/products/${id}`, data)
      return response.data.data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['products', 'detail', data.slug] })
    },
  })
}

export const useDeleteProduct = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/admin/products/${id}`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

// 3. Category Management Hooks
export const useAdminCategories = () => {
  return useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () => {
      const response = await api.get<{ data: Category[] }>('/categories')
      return response.data.data || []
    },
    staleTime: 10 * 60 * 1000,
  })
}

export const useCreateCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (categoryData: any) => {
      const response = await api.post<{ data: Category }>('/admin/categories', categoryData)
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] })
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export const useUpdateCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await api.patch<{ data: Category }>(`/admin/categories/${id}`, data)
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] })
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export const useDeleteCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/admin/categories/${id}`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] })
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

// 4. Order Management Hooks
export const useAdminOrders = (filters?: Record<string, any>) => {
  return useQuery({
    queryKey: ['admin', 'orders', filters],
    queryFn: async () => {
      const response = await api.get<{ data: Order[] }>('/admin/orders', { params: filters })
      return {
        orders: response.data.data || [],
        meta: (response.data as any).meta || { total: 0, page: 1, limit: 10, totalPages: 1 }
      }
    },
    staleTime: 30 * 1000,
  })
}

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: string; notes?: string }) => {
      const response = await api.patch<{ data: Order }>(`/admin/orders/${id}/status`, { status, notes })
      return response.data.data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', data.id] })
    },
  })
}

// 5. Inquiry Management Hooks
export interface Inquiry {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: 'PENDING' | 'RESPONDED' | 'RESOLVED'
  createdAt: string
  updatedAt: string
}

export const useAdminInquiries = (page = 1, limit = 20) => {
  return useQuery({
    queryKey: ['admin', 'inquiries', page, limit],
    queryFn: async () => {
      const response = await api.get<{ data: Inquiry[] }>('/admin/inquiries', {
        params: { page, limit },
      })
      return response.data.data || []
    },
    staleTime: 60 * 1000,
  })
}

export const useUpdateInquiryStatus = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await api.patch<{ data: Inquiry }>(`/admin/inquiries/${id}`, { status })
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'inquiries'] })
    },
  })
}

// 6. Loyalty Stamps Hooks
export const useAdminPendingLoyalty = () => {
  return useQuery({
    queryKey: ['admin', 'loyalty', 'pending'],
    queryFn: async () => {
      const response = await api.get<{ data: any[] }>('/admin/loyalty/pending')
      return response.data.data || []
    },
    staleTime: 10 * 1000,
  })
}

export const useApproveLoyaltyDiscount = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ userId, discountValue }: { userId: string; discountValue: number }) => {
      const response = await api.post<{ data: any }>('/admin/loyalty/approve', { userId, discountValue })
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'loyalty', 'pending'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard', 'stats'] })
    },
  })
}

export const useAdminMonitoringStats = () => {
  return useQuery({
    queryKey: ['admin', 'monitoring', 'stats'],
    queryFn: async () => {
      const response = await api.get<{ data: any }>('/admin/monitoring/stats')
      return response.data.data
    },
    refetchInterval: 30 * 1000, // Poll every 30 seconds for real-time monitoring
  })
}

export interface AdminNotification {
  id: string
  type: 'RETURN' | 'ORDER' | 'CUSTOM_REQUEST' | 'INQUIRY'
  title: string
  subtitle: string
  time: string
  link: string
  urgent: boolean
  upiId?: string | null
  metadata?: any
}

export const useAdminNotifications = () => {
  return useQuery({
    queryKey: ['admin', 'notifications', 'summary'],
    queryFn: async () => {
      const [ordersRes, requestsRes, inquiriesRes] = await Promise.allSettled([
        api.get<{ data: { orders: any[] } }>('/admin/orders', { params: { limit: 100 } }),
        api.get<{ data: any[] }>('/custom-requests'),
        api.get<{ data: any[] }>('/admin/inquiries')
      ])

      const notifications: AdminNotification[] = []

      // 1. Process Return Requests & Unfulfilled Orders
      if (ordersRes.status === 'fulfilled') {
        const orders = ordersRes.value.data?.data?.orders || []
        
        for (const order of orders) {
          if (order.status === 'RETURN_REQUESTED') {
            notifications.push({
              id: `return-${order.id}`,
              type: 'RETURN',
              title: `Return Request: #${order.orderNumber || order.id.slice(-6)}`,
              subtitle: order.returnUpiId ? `COD Refund UPI: ${order.returnUpiId}` : `Reason: ${order.returnReason || 'Customer requested return'}`,
              time: order.updatedAt || order.createdAt,
              link: '/admin/orders',
              urgent: true,
              upiId: order.returnUpiId,
              metadata: order,
            })
          } else if (order.status === 'RETURN_APPROVED' && order.paymentMethod === 'COD' && order.returnUpiId) {
            notifications.push({
              id: `return-approved-${order.id}`,
              type: 'RETURN',
              title: `Pending COD Refund: #${order.orderNumber || order.id.slice(-6)}`,
              subtitle: `Pay back via UPI: ${order.returnUpiId}`,
              time: order.updatedAt || order.createdAt,
              link: '/admin/orders',
              urgent: true,
              upiId: order.returnUpiId,
              metadata: order,
            })
          } else if (order.status === 'PENDING' || order.status === 'PROCESSING') {
            notifications.push({
              id: `order-${order.id}`,
              type: 'ORDER',
              title: `Pending Order: #${order.orderNumber || order.id.slice(-6)}`,
              subtitle: `Total: ₹${order.totalAmount || order.total || 0} (${order.paymentMethod || 'CARD'})`,
              time: order.createdAt,
              link: '/admin/orders',
              urgent: false,
              metadata: order,
            })
          }
        }
      }

      // 2. Process Custom 3D Requests
      if (requestsRes.status === 'fulfilled') {
        const requests = Array.isArray(requestsRes.value.data?.data) ? requestsRes.value.data.data : []
        for (const req of requests) {
          if (req.status === 'PENDING' || req.status === 'IN_REVIEW') {
            notifications.push({
              id: `custom-${req.id}`,
              type: 'CUSTOM_REQUEST',
              title: `Custom 3D Request: ${req.modelName || 'New Model'}`,
              subtitle: `Submitted by ${req.user?.name || req.name || 'Customer'}`,
              time: req.createdAt,
              link: '/admin/custom-requests',
              urgent: true,
              metadata: req,
            })
          }
        }
      }

      // 3. Process Support Email Inquiries
      if (inquiriesRes.status === 'fulfilled') {
        const inquiries = Array.isArray(inquiriesRes.value.data?.data) ? inquiriesRes.value.data.data : []
        for (const inq of inquiries) {
          // An inquiry is unread only if isReadByAdmin is explicitly false or missing, and not resolved
          const isUnread = (inq.isReadByAdmin === false || (inq.isReadByAdmin === undefined && inq.status === 'PENDING'))
          if (isUnread && inq.status !== 'RESOLVED') {
            notifications.push({
              id: `inquiry-${inq.id}`,
              type: 'INQUIRY',
              title: `Support Inquiry: ${inq.subject || 'New Message'}`,
              subtitle: `From ${inq.name || 'User'} (${inq.email || ''})`,
              time: inq.createdAt,
              link: '/admin/inquiries',
              urgent: false,
              metadata: inq,
            })
          }
        }
      }

      return notifications.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    },
    refetchInterval: 12 * 1000, // Poll every 12 seconds for live notifications
    staleTime: 5 * 1000,
  })
}

export const useAdminActivityLogs = (page = 1, limit = 10) => {
  return useQuery({
    queryKey: ['admin', 'activity-logs', page, limit],
    queryFn: async () => {
      const response = await api.get<{ data: any }>('/admin/activity-logs', {
        params: { page, limit },
      })
      return response.data.data
    },
    refetchInterval: 10 * 1000, // Poll every 10 seconds for real-time new activity notifications
    staleTime: 5 * 1000,
  })
}

