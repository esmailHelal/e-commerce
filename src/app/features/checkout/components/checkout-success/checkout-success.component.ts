import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Order } from '../../../../core/models/order.model';

@Component({
  selector: 'app-checkout-success',
  templateUrl: './checkout-success.component.html'
})
export class CheckoutSuccessComponent implements OnInit {
  order: Order | null = null;

  constructor(private router: Router) {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.order = navigation.extras.state['order'];
    }
  }

  ngOnInit(): void {
    if (!this.order) {
      // If no order data, redirect to home
      this.router.navigate(['/']);
    }
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
