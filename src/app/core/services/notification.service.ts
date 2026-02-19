import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, interval, Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { Notification } from '../models/notification.model';
import { OrderService } from './order.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService implements OnDestroy {
  private notifications$ = new BehaviorSubject<Notification[]>([]);
  private pollingSubscription?: Subscription;
  private lastOrderCount = 0;

  constructor(
    private messageService: MessageService,
    private orderService: OrderService
  ) {
    this.initWelcomeNotification();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  private initWelcomeNotification(): void {
    // Add welcome notification on service init
    setTimeout(() => {
      this.addNotification({
        type: 'info',
        title: 'Welcome to E-Shop!',
        message: 'Discover amazing products and great deals.',
        icon: 'pi-heart'
      });
    }, 1000);
  }

  getNotifications(): Observable<Notification[]> {
    return this.notifications$.asObservable();
  }

  getUnreadCount(): Observable<number> {
    return new Observable(observer => {
      this.notifications$.subscribe(notifications => {
        const unreadCount = notifications.filter(n => !n.read).length;
        observer.next(unreadCount);
      });
    });
  }

  addNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): void {
    const newNotification: Notification = {
      id: this.generateId(),
      timestamp: new Date(),
      read: false,
      ...notification
    };

    const currentNotifications = this.notifications$.value;
    this.notifications$.next([newNotification, ...currentNotifications]);

    // Show toast
    this.messageService.add({
      severity: notification.type === 'error' ? 'error' : notification.type,
      summary: notification.title,
      detail: notification.message,
      life: 3000
    });
  }

  markAsRead(notificationId: string): void {
    const notifications = this.notifications$.value.map(n =>
      n.id === notificationId ? { ...n, read: true } : n
    );
    this.notifications$.next(notifications);
  }

  markAllAsRead(): void {
    const notifications = this.notifications$.value.map(n => ({ ...n, read: true }));
    this.notifications$.next(notifications);
  }

  clearAll(): void {
    this.notifications$.next([]);
  }

  startPolling(): void {
    if (this.pollingSubscription) {
      return; // Already polling
    }

    // Poll every 30 seconds
    this.pollingSubscription = interval(30000).subscribe(() => {
      this.checkForUpdates();
    });

    // Initial check
    this.checkForUpdates();
  }

  stopPolling(): void {
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
      this.pollingSubscription = undefined;
    }
  }

  private checkForUpdates(): void {
    // Check for new orders (simplified - in real app would check backend)
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      const cart = JSON.parse(storedCart);
      if (cart.length > 0) {
        // Check if we should show low stock alert
        this.checkLowStock(cart);
      }
    }

    // Occasionally show promotional notifications
    if (Math.random() < 0.1) { // 10% chance every 30 seconds
      this.addPromotionalNotification();
    }
  }

  private checkLowStock(cart: any[]): void {
    cart.forEach(item => {
      if (item.product?.stock < 10 && item.product?.stock > 0) {
        // Check if we already notified about this product
        const existingNotification = this.notifications$.value.find(
          n => n.message.includes(item.product.name) && n.type === 'warning'
        );
        
        if (!existingNotification) {
          this.addNotification({
            type: 'warning',
            title: 'Low Stock Alert',
            message: `Only ${item.product.stock} items left for ${item.product.name}!`,
            icon: 'pi-exclamation-triangle'
          });
        }
      }
    });
  }

  private addPromotionalNotification(): void {
    const promotions = [
      {
        title: 'New Arrivals!',
        message: 'Check out our latest Electronics collection.',
        icon: 'pi-sparkles'
      },
      {
        title: 'Special Offer',
        message: 'Get 20% off on Sports equipment this week!',
        icon: 'pi-gift'
      },
      {
        title: 'Top Rated',
        message: 'Our customers love the Organic Green Tea Set!',
        icon: 'pi-star'
      }
    ];

    const promo = promotions[Math.floor(Math.random() * promotions.length)];
    this.addNotification({
      type: 'info',
      ...promo
    });
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Helper method for components to easily add notifications
  notifySuccess(title: string, message: string): void {
    this.addNotification({
      type: 'success',
      title,
      message,
      icon: 'pi-check-circle'
    });
  }

  notifyError(title: string, message: string): void {
    this.addNotification({
      type: 'error',
      title,
      message,
      icon: 'pi-times-circle'
    });
  }

  notifyInfo(title: string, message: string): void {
    this.addNotification({
      type: 'info',
      title,
      message,
      icon: 'pi-info-circle'
    });
  }

  notifyWarning(title: string, message: string): void {
    this.addNotification({
      type: 'warning',
      title,
      message,
      icon: 'pi-exclamation-triangle'
    });
  }
}
