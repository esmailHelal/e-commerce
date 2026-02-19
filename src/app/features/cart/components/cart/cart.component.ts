import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MessageService } from 'primeng/api';
import { CartService } from '../../../../core/services/cart.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Cart, CartItem } from '../../../../core/models/cart.model';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html'
})
export class CartComponent implements OnInit, OnDestroy {
  cart: Cart | null = null;
  discountCode = '';
  
  private destroy$ = new Subject<void>();

  constructor(
    private cartService: CartService,
    private messageService: MessageService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    console.log('da5l constructor');
    
  }

  ngOnInit(): void {
    this.cartService.cart$
      .pipe(takeUntil(this.destroy$))
      .subscribe(cart => {
        this.cart = cart;
       
        
      });

      console.log(this.cart,'cart');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  updateQuantity(item: CartItem, newQuantity: number): void {
    if (newQuantity <= 0) {
      this.removeItem(item);
      return;
    }

    if (newQuantity > item.product.stock) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Warning',
        detail: 'Requested quantity exceeds available stock'
      });
      return;
    }

    this.cartService.updateQuantity(item.product.id, newQuantity);
    
    this.messageService.add({
      severity: 'info',
      summary: 'Updated',
      detail: 'Cart quantity updated'
    });
  }

  removeItem(item: CartItem): void {
    this.cartService.removeFromCart(item.product.id);
    
    this.messageService.add({
      severity: 'success',
      summary: 'Removed',
      detail: `${item.product.name} removed from cart`
    });
  }

  applyDiscount(): void {
    if (!this.discountCode.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Warning',
        detail: 'Please enter a discount code'
      });
      return;
    }

    const applied = this.cartService.applyDiscount(this.discountCode);
    
    if (applied) {
      const discount = this.cart?.discount || 0;
      this.notificationService.notifySuccess(
        'Discount Applied!',
        `Congratulations! You saved $${discount.toFixed(2)} with code "${this.discountCode.toUpperCase()}"`
      );
      this.discountCode = '';
    } else {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Invalid discount code'
      });
    }
  }

  clearCart(): void {
    this.cartService.clearCart();
    
    this.messageService.add({
      severity: 'info',
      summary: 'Cleared',
      detail: 'Cart has been cleared'
    });
  }

  proceedToCheckout(): void {
    if (this.cart && this.cart.items.length > 0) {
      this.router.navigate(['/checkout']);
    }
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  getItemTotal(item: CartItem): number {
    return item.product.price * item.quantity;
  }
}
