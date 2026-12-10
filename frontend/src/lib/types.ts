export type MovementType = 'Automatic' | 'Manual' | 'Quartz';
export type MaterialType = 'Gold' | 'Steel' | 'Titanium' | 'Platinum';
export type OrderStatus = 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Watch {
  id: number;
  brand: string;
  name: string;
  description: string;
  price: number;
  movement: MovementType;
  material: MaterialType;
  diameter_mm: number;
  water_resistance_m: number;
  image_url: string;
  stock: number;
  featured: boolean;
  created_at: string;
}

export interface WatchMeta {
  brands: string[];
  movements: MovementType[];
  materials: MaterialType[];
  price: {
    min: number;
    max: number;
  };
}

export interface WatchFilters {
  brand?: string;
  movement?: string;
  material?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  q?: string;
  sort?: 'price_asc' | 'price_desc' | 'newest';
  page?: number;
  limit?: number;
}

export interface WatchListResponse {
  items: Watch[];
  total: number;
  page: number;
  pages: number;
}

export interface CartItem {
  watch: Watch;
  quantity: number;
}

export interface OrderItemDetail {
  watchId: number;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  customer_name: string;
  customer_email: string;
  address: string;
  total: number;
  status: OrderStatus;
  created_at: string;
  items?: OrderItemDetail[];
}

export interface CreateOrderPayload {
  customerName: string;
  customerEmail: string;
  address: string;
  items: Array<{
    watchId: number;
    quantity: number;
  }>;
}

export interface DashboardTotals {
  revenue: number;
  orders: number;
  pending: number;
  watches: number;
  low_stock: number;
}

export interface DashboardRecentOrder {
  id: number;
  customer_name: string;
  total: number;
  status: OrderStatus;
  created_at: string;
}

export interface DashboardDailySales {
  day: string;
  sales: number;
}

export interface DashboardTopBrand {
  brand: string;
  revenue: number;
}

export interface DashboardStats {
  totals: DashboardTotals;
  recent: DashboardRecentOrder[];
  daily: DashboardDailySales[];
  topBrands: DashboardTopBrand[];
}

export interface User {
  id: number;
  email: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
