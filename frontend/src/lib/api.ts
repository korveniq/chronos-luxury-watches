import type {
  AuthResponse,
  CreateOrderPayload,
  DashboardStats,
  Order,
  OrderStatus,
  Watch,
  WatchFilters,
  WatchListResponse,
  WatchMeta,
} from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('chronos_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = 'API request failed';
    try {
      const errData = await res.json();
      message = errData.error || errData.message || message;
    } catch {
      // non-JSON error body fallback
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) {
    return null as T;
  }

  return res.json();
}

export const api = {
  // Watches
  getWatches: async (filters: WatchFilters = {}): Promise<WatchListResponse> => {
    const params = new URLSearchParams();
    if (filters.brand) params.set('brand', filters.brand);
    if (filters.movement) params.set('movement', filters.movement);
    if (filters.material) params.set('material', filters.material);
    if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice));
    if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice));
    if (filters.featured !== undefined) params.set('featured', String(filters.featured));
    if (filters.q) params.set('q', filters.q);
    if (filters.sort) params.set('sort', filters.sort);
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit));

    const queryStr = params.toString();
    return request<WatchListResponse>(`/watches${queryStr ? `?${queryStr}` : ''}`);
  },

  getWatchMeta: async (): Promise<WatchMeta> => {
    return request<WatchMeta>('/watches/meta');
  },

  getWatchById: async (id: number): Promise<Watch> => {
    return request<Watch>(`/watches/${id}`);
  },

  createWatch: async (data: Partial<Watch>): Promise<Watch> => {
    return request<Watch>('/watches', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateWatch: async (id: number, data: Partial<Watch>): Promise<Watch> => {
    return request<Watch>(`/watches/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteWatch: async (id: number): Promise<void> => {
    return request<void>(`/watches/${id}`, {
      method: 'DELETE',
    });
  },

  // Orders
  createOrder: async (payload: CreateOrderPayload): Promise<Order> => {
    return request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getOrders: async (): Promise<Order[]> => {
    return request<Order[]>('/orders');
  },

  updateOrderStatus: async (id: number, status: OrderStatus): Promise<{ id: number; status: OrderStatus }> => {
    return request<{ id: number; status: OrderStatus }>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Stats
  getStats: async (): Promise<DashboardStats> => {
    return request<DashboardStats>('/stats');
  },

  // Auth
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const res = await request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token && typeof window !== 'undefined') {
      localStorage.setItem('chronos_token', res.token);
      localStorage.setItem('chronos_user', JSON.stringify(res.user));
    }
    return res;
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('chronos_token');
      localStorage.removeItem('chronos_user');
    }
  },

  getCurrentUser: () => {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem('chronos_user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },
};

export { ApiError };
