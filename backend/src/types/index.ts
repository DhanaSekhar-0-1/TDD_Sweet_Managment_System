// src/types/index.ts

export interface User {
  id: number;
  email: string;
  password: string;
  role: 'user' | 'admin';
  created_at: Date;
  updated_at: Date;
}

export interface UserDTO {
  id: number;
  email: string;
  role: 'user' | 'admin';
}

export interface Sweet {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  description?: string;
  created_at: Date;
  updated_at: Date;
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

export interface SearchSweetsQuery {
  name?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface JWTPayload {
  userId: number;
  email: string;
  role: 'user' | 'admin';
}

export interface AuthResponse {
  user: UserDTO;
  token: string;
  message: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}