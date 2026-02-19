import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { LoadingService } from '../../../../core/services/loading.service';
import { Product, Category } from '../../../../core/models/product.model';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html'
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  categories: Category[] = [];
  
  loading$: Observable<boolean>;
  totalRecords = 0;
  rows = 12;
  currentPage = 1;
  
  searchTerm = '';
  selectedCategory = 'all';
  selectedSort = '';
  
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  sortOptions = [
    { label: 'Price: Low to High', value: 'price_asc' },
    { label: 'Price: High to Low', value: 'price_desc' },
    { label: 'Name: A to Z', value: 'name_asc' },
    { label: 'Name: Z to A', value: 'name_desc' }
  ];

  constructor(
    private productService: ProductService,
    private loadingService: LoadingService,
    private router: Router
  ) {
    this.loading$ = this.loadingService.loading$;
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
    this.setupSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearch(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(searchTerm => {
      this.searchTerm = searchTerm;
      this.currentPage = 1;
      this.loadProducts();
    });
  }

  loadCategories(): void {
    this.productService.getCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (categories) => {
          this.categories = [
            { id: 'all', name: 'All Categories' },
            ...categories
          ];
        },
        error: (error) => console.error('Error loading categories:', error)
      });
  }

  loadProducts(): void {
    this.productService.getProducts(
      this.currentPage,
      this.rows,
      this.searchTerm,
      this.selectedCategory,
      this.selectedSort
    )
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (result) => {
        this.products = result.data;
        this.totalRecords = result.total;
      },
      error: (error) => {
        console.error('Error loading products:', error);
      }
    });
  }

  onSearch(event: any): void {
    this.searchSubject.next(event.target.value);
  }

  onCategoryChange(): void {
    this.currentPage = 1;
    this.loadProducts();
  }

  onSortChange(): void {
    this.loadProducts();
  }

  onPageChange(event: any): void {
    this.currentPage = event.page + 1;
    this.loadProducts();
  }

  viewProduct(product: Product): void {
    this.router.navigate(['/products', product.id]);
  }

  getRatingClass(rating: number | undefined): string {
    if (!rating) return '';
    if (rating >= 4.5) return 'excellent';
    if (rating >= 4) return 'good';
    if (rating >= 3) return 'average';
    return 'poor';
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId;
  }
}
