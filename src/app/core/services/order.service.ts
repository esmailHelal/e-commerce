import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Order } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  constructor(private apiService: ApiService) {}

  createOrder(order: Order): Observable<Order> {
    return this.apiService.post<Order>('orders', {
      ...order,
      createdAt: new Date(),
      status: 'pending'
    });
  }

  getOrderById(id: number): Observable<Order> {
    return this.apiService.get<Order>(`orders/${id}`);
  }

  getUserOrders(): Observable<Order[]> {
    return this.apiService.get<Order[]>('orders');
  }
}

