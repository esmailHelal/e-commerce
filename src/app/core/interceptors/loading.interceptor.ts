import { Injectable } from '@angular/core';
import { HttpEvent, HttpInterceptor, HttpHandler, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { finalize, catchError } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  private activeRequests = 0;

  constructor(private loadingService: LoadingService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    console.log('Before request - active requests:', this.activeRequests);
    
    // Show loading only when starting first request
    if (this.activeRequests === 0) {
      this.loadingService.show();
      console.log('Loading spinner shown');
    }

    this.activeRequests++;
    console.log('After increment - active requests:', this.activeRequests);
    
    return next.handle(req).pipe(
      finalize(() => {
        this.decrementRequests();
      })
    );
  }

  private decrementRequests(): void {
    this.activeRequests--;
    console.log('After decrement - active requests:', this.activeRequests);
    
    // Safeguard: prevent negative values
    if (this.activeRequests < 0) {
      console.warn('Active requests went negative! Resetting to 0');
      this.activeRequests = 0;
    }
    
    // Hide loading only when all requests are complete
    if (this.activeRequests === 0) {
      setTimeout(() => {
        this.loadingService.hide();
        console.log('Loading spinner hidden - all requests complete');
      }, 100);
    }
  }
}

