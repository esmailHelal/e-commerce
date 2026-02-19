import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, of, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Product, Category } from '../models/product.model';
import { HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private productsCache$ = new BehaviorSubject<Product[]>([]);
  private categoriesCache$ = new BehaviorSubject<Category[]>([]);

  constructor(private apiService: ApiService) {
    this.loadCategories();
  }

  getProducts(
    page: number = 1,
    limit: number = 12,
    search?: string,
    category?: string,
    sortBy?: string
  ): Observable<{ data: Product[], total: number }> {
    // Build query parameters for server-side filtering
    let params = new HttpParams();

    // Server-side category filter (json-server supports this)
    if (category && category !== 'all') {
      params = params.set('category', category);
    }

    // Server-side search filter (json-server supports q parameter)
    if (search) {
      params = params.set('q', search);
    }

    // Server-side sorting (json-server supports _sort and _order)
    if (sortBy) {
      const [field, order] = sortBy.split('_');
      params = params.set('_sort', field).set('_order', order);
    }

    // Fetch products with server-side filters
    return this.apiService.get<Product[]>('products', params).pipe(
      map(filteredProducts => {
        const total = filteredProducts.length;
        
        // Client-side pagination (since json-server pagination doesn't return total count easily)
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const data = filteredProducts.slice(startIndex, endIndex);

        return { data, total };
      }),
      tap(result => {
        if (page === 1 && !search && !category && !sortBy) {
          this.productsCache$.next(result.data);
        }
      }),
      catchError(error => {
        console.error('Error fetching products:', error);
        return of({ data: [], total: 0 });
      })
    );
  }

  getProductById(id: number): Observable<Product> {
    // Check cache first
    const cachedProduct = this.productsCache$.value.find(p => p.id === id);
    if (cachedProduct) {
      return of(cachedProduct);
    }

    return this.apiService.get<Product>(`products/${id}`).pipe(
      catchError(error => {
        console.error(`Error fetching product with id ${id}:`, error);
        throw error;
      })
    );
  }

  getCategories(): Observable<Category[]> {
    if (this.categoriesCache$.value.length > 0) {
      return this.categoriesCache$.asObservable();
    }

    return this.apiService.get<Category[]>('categories').pipe(
      tap(categories => this.categoriesCache$.next(categories)),
      catchError(error => {
        console.error('Error fetching categories:', error);
        return of([]);
      })
    );
  }

  private loadCategories(): void {
    this.getCategories().subscribe();
  }

  getFeaturedProducts(limit: number = 4): Observable<Product[]> {
    return this.apiService.get<Product[]>('products').pipe(
      map(products => products.filter(p => p.featured).slice(0, limit)),
      catchError(error => {
        console.error('Error fetching featured products:', error);
        return of([]);
      })
    );
  }

  searchProducts(query: string): Observable<Product[]> {
    return this.apiService.get<Product[]>('products').pipe(
      map(products => {
        const lowerQuery = query.toLowerCase();
        return products.filter(p =>
          p.name.toLowerCase().includes(lowerQuery) ||
          p.description.toLowerCase().includes(lowerQuery)
        );
      }),
      catchError(error => {
        console.error('Error searching products:', error);
        return of([]);
      })
    );
  }
}

