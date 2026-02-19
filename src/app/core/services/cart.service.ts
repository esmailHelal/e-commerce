import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Cart, CartItem } from '../models/cart.model';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly CART_STORAGE_KEY = 'ecommerce_cart';
  private readonly TAX_RATE = 0.08; // 8% tax

  private cartSubject = new BehaviorSubject<Cart>(this.loadCart());
  public cart$: Observable<Cart> = this.cartSubject.asObservable();

  constructor() {}

  private loadCart(): Cart {
    const cartData = localStorage.getItem(this.CART_STORAGE_KEY);
    if (cartData) {
      return JSON.parse(cartData);
    }
    return this.createEmptyCart();
  }

  private saveCart(cart: Cart): void {
    localStorage.setItem(this.CART_STORAGE_KEY, JSON.stringify(cart));
    this.cartSubject.next(cart);
  }

  private createEmptyCart(): Cart {
    return {
      items: [],
      subtotal: 0,
      tax: 0,
      total: 0
    };
  }

  private calculateTotals(items: CartItem[]): { subtotal: number, tax: number, total: number } {
    const subtotal = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const tax = subtotal * this.TAX_RATE;
    const total = subtotal + tax;
    
    return { subtotal, tax, total };
  }

  addToCart(product: Product, quantity: number = 1): void {
    const currentCart = this.cartSubject.value;
    const existingItem = currentCart.items.find(item => item.product.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      currentCart.items.push({ product, quantity });
    }

    const totals = this.calculateTotals(currentCart.items);
    const updatedCart: Cart = {
      ...currentCart,
      ...totals
    };

    this.saveCart(updatedCart);
  }

  removeFromCart(productId: number): void {
    const currentCart = this.cartSubject.value;
    currentCart.items = currentCart.items.filter(item => item.product.id !== productId);

    const totals = this.calculateTotals(currentCart.items);
    const updatedCart: Cart = {
      ...currentCart,
      ...totals
    };

    this.saveCart(updatedCart);
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const currentCart = this.cartSubject.value;
    const item = currentCart.items.find(item => item.product.id === productId);

    if (item) {
      item.quantity = quantity;
      const totals = this.calculateTotals(currentCart.items);
      const updatedCart: Cart = {
        ...currentCart,
        ...totals
      };

      this.saveCart(updatedCart);
    }
  }

  clearCart(): void {
    this.saveCart(this.createEmptyCart());
  }

  getCartItemCount(): Observable<number> {
    return new BehaviorSubject(
      this.cartSubject.value.items.reduce((count, item) => count + item.quantity, 0)
    ).asObservable();
  }

  getCurrentCart(): Cart {
    return this.cartSubject.value;
  }

  applyDiscount(discountCode: string): boolean {
    // Mock discount validation
    const validCodes: { [key: string]: number } = {
      'SAVE10': 0.10,
      'SAVE20': 0.20,
      'WELCOME': 0.15
    };

    const discountRate = validCodes[discountCode.toUpperCase()];
    if (discountRate) {
      const currentCart = this.cartSubject.value;
      const discount = currentCart.subtotal * discountRate;
      const total = currentCart.subtotal + currentCart.tax - discount;

      const updatedCart: Cart = {
        ...currentCart,
        discount,
        total
      };

      this.saveCart(updatedCart);
      return true;
    }

    return false;
  }
}

