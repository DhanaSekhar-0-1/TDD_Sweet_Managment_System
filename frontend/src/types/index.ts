// src/types/index.ts

// ============================================================================
// USER TYPES
// ============================================================================

export interface User {
  id: number;
  email: string;
  role: 'user' | 'admin';
  created_at?: string;
  updated_at?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  message?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
}

// ============================================================================
// SWEET TYPES
// ============================================================================

export interface Sweet {
  id: number;
  name: string;
  category: string;
  price: string | number;
  quantity: number;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SweetsResponse {
  sweets: Sweet[];
  count: number;
}

export interface SweetResponse {
  sweet: Sweet;
  message?: string;
}

export interface CreateSweetDTO {
  name: string;
  category: string;
  price: number;
  quantity: number;
  description?: string;
}

export interface UpdateSweetDTO {
  name?: string;
  category?: string;
  price?: number;
  quantity?: number;
  description?: string;
}

export interface SearchSweetsParams {
  name?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
}

export interface PurchaseDTO {
  quantity: number;
}

export interface RestockDTO {
  quantity: number;
}

// ============================================================================
// CART TYPES
// ============================================================================

export interface CartItem {
  sweet: Sweet;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}

// ============================================================================
// MOBILE/DEMO TYPES
// ============================================================================

export interface VersionResponse {
  version: string;
  minVersion: string;
  updateRequired: boolean;
  message?: string;
}

export interface FeaturedSweetsResponse {
  sweets: Sweet[];
  count: number;
}

export interface CategoriesResponse {
  categories: string[];
}

export interface DemoPurchaseResponse {
  message: string;
  sweet: Sweet;
  demoMode: boolean;
  notice?: string;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  error?: string;
}

export interface ErrorResponse {
  error: string;
  message?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface HealthResponse {
  status: 'ok' | 'error';
  database?: 'connected' | 'disconnected';
  timestamp: string;
  environment?: string;
  demoMode?: boolean;
  service?: string;
}

// ============================================================================
// FORM TYPES
// ============================================================================

export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface SweetFormData {
  name: string;
  category: string;
  price: string;
  quantity: string;
  description: string;
}

// ============================================================================
// FILTER/SORT TYPES
// ============================================================================

export interface FilterOptions {
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  searchTerm?: string;
}

export type SortOption = 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

// ============================================================================
// PAGINATION TYPES
// ============================================================================

export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// ============================================================================
// ROUTE TYPES
// ============================================================================

export interface RouteConfig {
  path: string;
  element: JSX.Element;
  protected?: boolean;
  adminOnly?: boolean;
}

// ============================================================================
// STORE TYPES
// ============================================================================

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User, token: string) => void;
  checkAuth: () => Promise<boolean>;
}

export interface CartState {
  items: CartItem[];
  addItem: (sweet: Sweet, quantity: number) => void;
  removeItem: (sweetId: number) => void;
  updateQuantity: (sweetId: number, quantity: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
}

// ============================================================================
// COMPONENT PROP TYPES
// ============================================================================

export interface ProtectedRouteProps {
  children: React.ReactNode;
}

export interface AdminRouteProps {
  children: React.ReactNode;
}

export interface LayoutProps {
  children: React.ReactNode;
}

export interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  message?: string;
}

export interface SweetCardProps {
  sweet: Sweet;
}

export interface CartItemProps {
  item: CartItem;
  onRemove: (id: number) => void;
  onUpdateQuantity: (id: number, quantity: number) => void;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type Nullable<T> = T | null;

export type Optional<T> = T | undefined;

export type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

// ============================================================================
// CONSTANTS TYPES
// ============================================================================

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export enum SweetCategory {
  CHOCOLATE = 'Chocolate',
  GUMMY = 'Gummy',
  HARD_CANDY = 'Hard Candy',
  SOUR = 'Sour',
  MINT = 'Mint',
  CARAMEL = 'Caramel',
  LICORICE = 'Licorice',
  JELLY = 'Jelly',
}

export enum ApiEndpoint {
  AUTH_REGISTER = '/auth/register',
  AUTH_LOGIN = '/auth/login',
  AUTH_ME = '/auth/me',
  AUTH_VERIFY = '/auth/verify',
  SWEETS = '/sweets',
  SWEETS_SEARCH = '/sweets/search',
  SWEETS_CATEGORIES = '/sweets/categories',
  MOBILE_VERSION = '/mobile/version',
  MOBILE_FEATURED = '/mobile/featured',
  MOBILE_DEMO_PURCHASE = '/mobile/demo-purchase',
  HEALTH = '/health',
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

export const isUser = (obj: any): obj is User => {
  return (
    obj &&
    typeof obj.id === 'number' &&
    typeof obj.email === 'string' &&
    (obj.role === 'user' || obj.role === 'admin')
  );
};

export const isSweet = (obj: any): obj is Sweet => {
  return (
    obj &&
    typeof obj.id === 'number' &&
    typeof obj.name === 'string' &&
    typeof obj.category === 'string' &&
    (typeof obj.price === 'string' || typeof obj.price === 'number') &&
    typeof obj.quantity === 'number'
  );
};

export const isCartItem = (obj: any): obj is CartItem => {
  return obj && isSweet(obj.sweet) && typeof obj.quantity === 'number';
};

// ============================================================================
// HELPER TYPES
// ============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

export type ValueOf<T> = T[keyof T];

export type Entries<T> = {
  [K in keyof T]: [K, T[K]];
}[keyof T][];

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  // Re-export everything as default if needed
};
```