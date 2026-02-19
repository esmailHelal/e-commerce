export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  images?: string[];
  stock: number;
  rating?: number;
  reviews?: number;
  featured?: boolean;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
}

