import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MessageService } from 'primeng/api';
import { CartService } from '../../../../core/services/cart.service';
import { OrderService } from '../../../../core/services/order.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Cart } from '../../../../core/models/cart.model';
import { Order } from '../../../../core/models/order.model';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html'
})
export class CheckoutComponent implements OnInit, OnDestroy {
  cart: Cart | null = null;
  checkoutForm: FormGroup;
  submitting = false;
  
  paymentMethods = [
    { label: 'Credit Card', value: 'credit_card' },
    { label: 'Debit Card', value: 'debit_card' },
    { label: 'PayPal', value: 'paypal' },
    { label: 'Cash on Delivery', value: 'cod' }
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private messageService: MessageService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.checkoutForm = this.createForm();
  }

  ngOnInit(): void {
    this.cartService.cart$
      .pipe(takeUntil(this.destroy$))
      .subscribe(cart => {
        this.cart = cart;
        if (cart.items.length === 0) {
          this.messageService.add({
            severity: 'warn',
            summary: 'Empty Cart',
            detail: 'Your cart is empty. Add items before checkout.'
          });
          this.router.navigate(['/products']);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10,}$/)]],
      address: ['', [Validators.required, Validators.minLength(10)]],
      city: ['', [Validators.required]],
      state: ['', [Validators.required]],
      zipCode: ['', [Validators.required, Validators.pattern(/^[0-9]{5,6}$/)]],
      paymentMethod: ['credit_card', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.checkoutForm.invalid) {
      Object.keys(this.checkoutForm.controls).forEach(key => {
        this.checkoutForm.controls[key].markAsTouched();
      });
      
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fill in all required fields correctly'
      });
      return;
    }

    if (!this.cart || this.cart.items.length === 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Cart is empty'
      });
      return;
    }

    this.submitting = true;

    const order: Order = {
      items: this.cart.items,
      shippingInfo: this.checkoutForm.value,
      paymentMethod: this.checkoutForm.value.paymentMethod,
      subtotal: this.cart.subtotal,
      tax: this.cart.tax,
      total: this.cart.total,
      discount: this.cart.discount
    };

    this.orderService.createOrder(order)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (createdOrder) => {
          this.submitting = false;
          
          // Add notification for successful order
          this.notificationService.notifySuccess(
            'Order Confirmed!',
            `Order #${createdOrder.id} placed successfully! Total: $${createdOrder.total.toFixed(2)}`
          );

          this.cartService.clearCart();
          this.router.navigate(['/checkout/success'], { 
            state: { order: createdOrder } 
          });
        },
        error: (error) => {
          this.submitting = false;
          console.error('Order error:', error);
          
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to place order. Please try again.'
          });
        }
      });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.checkoutForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getErrorMessage(fieldName: string): string {
    const field = this.checkoutForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.errors['required']) return 'This field is required';
    if (field.errors['email']) return 'Invalid email address';
    if (field.errors['minlength']) return `Minimum ${field.errors['minlength'].requiredLength} characters required`;
    if (field.errors['pattern']) {
      if (fieldName === 'phone') return 'Invalid phone number (minimum 10 digits)';
      if (fieldName === 'zipCode') return 'Invalid ZIP code (5-6 digits)';
    }
    
    return 'Invalid value';
  }

  cancelCheckout(): void {
    this.router.navigate(['/cart']);
  }
}
