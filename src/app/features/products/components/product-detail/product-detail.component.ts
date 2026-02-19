import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MessageService } from 'primeng/api';
import { ProductService } from '../../../../core/services/product.service';
import { CartService } from '../../../../core/services/cart.service';
import { LoadingService } from '../../../../core/services/loading.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Product, Category } from '../../../../core/models/product.model';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html'
})
export class ProductDetailComponent implements OnInit, OnDestroy {
  product: Product | null = null;
  relatedProducts: Product[] = [];
  categories: Category[] = [];
  loading$: Observable<boolean>;
  quantity = 1;
  selectedImageIndex = 0;
  
  breadcrumbItems: any[] = [];
  home = { icon: 'pi pi-home', routerLink: '/' };

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private messageService: MessageService,
    private loadingService: LoadingService,
    private notificationService: NotificationService
  ) {
    this.loading$ = this.loadingService.loading$;
  }

  ngOnInit(): void {
    this.loadCategories();
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const productId = +params['id'];
      if (productId) {
        this.loadProduct(productId);
      }
    });
  }

  loadCategories(): void {
    this.productService.getCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (categories) => {
          this.categories = categories;
        },
        error: (error) => console.error('Error loading categories:', error)
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProduct(id: number): void {
    this.productService.getProductById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (product) => {
          this.product = product;
          this.updateBreadcrumb();
          this.loadRelatedProducts();
        },
        error: (error) => {
          console.error('Error loading product:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load product details'
          });
        }
      });
  }

  loadRelatedProducts(): void {
    if (this.product) {
      this.productService.getFeaturedProducts(4)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (products) => {
            this.relatedProducts = products.filter(p => p.id !== this.product?.id).slice(0, 4);
          },
          error: (error) => console.error('Error loading related products:', error)
        });
    }
  }

  updateBreadcrumb(): void {
    if (this.product) {
      this.breadcrumbItems = [
        { label: 'Products', routerLink: '/products' },
        { label: this.getCategoryName(this.product.category) },
        { label: this.product.name }
      ];
    }
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId;
  }

  addToCart(): void {
    if (this.product && this.quantity > 0) {
      if (this.quantity > this.product.stock) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Warning',
          detail: 'Requested quantity exceeds available stock'
        });
        return;
      }

      this.cartService.addToCart(this.product, this.quantity);
      
      // Add notification
      this.notificationService.notifySuccess(
        'Added to Cart',
        `${this.product.name} (x${this.quantity}) added to your cart`
      );
    }
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }

  getImages(): string[] {
    if (!this.product) return [];
    return this.product.images || [this.product.imageUrl];
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }

  viewRelatedProduct(product: Product): void {
    this.router.navigate(['/products', product.id]);
  }
}
