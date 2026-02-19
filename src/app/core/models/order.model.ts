import { CartItem } from './cart.model';

export interface ShippingInfo {
  fullName: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
}

export interface Order {
  id?: number;
  items: CartItem[];
  shippingInfo: ShippingInfo;
  paymentMethod: string;
  subtotal: number;
  tax: number;
  total: number;
  discount?: number;
  status?: string;
  createdAt?: Date;
}

