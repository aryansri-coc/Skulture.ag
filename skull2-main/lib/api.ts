import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios'

const API_BASE_URL = typeof window !== 'undefined'
  ? '/api'
  : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api')

// Create Axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - Add authorization token and prevent leading slash from overriding baseURL
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 1. Ensure baseURL is set correctly (relative on client, env-based on server)
    if (typeof window !== 'undefined') {
      config.baseURL = '/api'
    } else {
      config.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    }

    // 2. Strip leading slash from endpoint paths to prevent Axios from resolving relative to root '/'
    if (config.url && config.url.startsWith('/')) {
      config.url = config.url.substring(1)
    }

    // 3. Inject Authorization Header on client-side
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('authToken')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }

    // 4. Add timestamp cache-buster for GET requests to prevent CDN/browser caching
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      }
    }

    return config
  },
  (error: AxiosError) => Promise.reject(error)
)

import { mockProducts } from './mockProducts'

const mockCategories = [
  { id: 'cat_1', name: 'Anime Figures', slug: 'anime-figures', description: 'High-detail tabletop figures and models' },
  { id: 'cat_2', name: 'Desk Accessories', slug: 'desk-accessories', description: 'Useful tools, brackets, and household objects' },
  { id: 'cat_3', name: 'Custom Designs', slug: 'custom-designs', description: 'Artistic designs and beautiful display pieces' },
  { id: 'cat_4', name: 'Miniatures', slug: 'miniatures', description: 'High-detail tabletop figures and models' },
  { id: 'cat_5', name: 'Home Decor', slug: 'home-decor', description: 'Artistic designs and beautiful display pieces' },
  { id: 'cat_6', name: 'Keychains', slug: 'keychains', description: 'Real working planetary gears on your key ring' },
]

// Response interceptor - Handle errors & cache serving
api.interceptors.response.use(
  (response) => {
    // Cache successful GET requests for products and categories
    const config = response.config
    if (config && config.method === 'get' && typeof window !== 'undefined') {
      const url = config.url || ''
      if (
        url === '/products' ||
        url === '/products/featured' ||
        url.includes('/products/slug/')
      ) {
        try {
          localStorage.setItem(`api-cache:${url}`, JSON.stringify(response.data))
        } catch (e) {
          console.warn('Error saving API response to localStorage cache:', e)
        }
      }
    }
    return response
  },
  (error: AxiosError) => {
    const config = error.config

    // If backend is not connected (network error or server error), attempt to serve from cache
    if (config && config.method === 'get' && typeof window !== 'undefined') {
      const url = config.url || ''
      if (
        url === '/products' ||
        url === '/products/featured' ||
        url.includes('/products/slug/')
      ) {
        const cached = localStorage.getItem(`api-cache:${url}`)
        if (cached) {
          try {
            const cachedData = JSON.parse(cached)
            console.log(`[API Cache] Serving cached data for ${url}`)
            return Promise.resolve({
              data: cachedData,
              status: 200,
              statusText: 'OK',
              headers: {},
              config,
            } as any)
          } catch (e) {
            console.warn(`Error parsing cached data for ${url}:`, e)
          }
        }

        // If no cache exists, construct a mock response from local mock data
        console.log(`[API Cache] No cache for ${url}, constructing mock fallback response`)
        let fallbackData: any = null
        if (url === '/products') {
          fallbackData = { success: true, data: [] }
        } else if (url === '/products/featured') {
          fallbackData = { success: true, data: [] }
        } else if (url === '/categories') {
          fallbackData = { success: true, data: mockCategories }
        } else if (url.includes('/products/slug/')) {
          fallbackData = { success: true, data: null }
        }

        if (fallbackData) {
          return Promise.resolve({
            data: fallbackData,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          } as any)
        }
      }
    }

    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken')
        if (window.location.pathname !== '/auth/login') {
          window.location.href = '/auth/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api
export { api }

