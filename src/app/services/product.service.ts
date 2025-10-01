import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface Product {
  id: number;
  category: string;
  productCode: string;
  name: string;
  imageUrl: string;
  price: number;
  minimumQuantity: number;
  discountRate: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = `${environment.apiUrl}/api/products`;
  
  private productsSubject = new BehaviorSubject<Product[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  
  products$ = this.productsSubject.asObservable();
  loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {}

  getProducts(page: number = 1, pageSize: number = 12, category?: string, searchTerm?: string): Observable<Product[]> {
    this.loadingSubject.next(true);
    
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    
    if (category) params = params.set('category', category);
    if (searchTerm) params = params.set('searchTerm', searchTerm);

    return this.http.get<Product[]>(this.apiUrl, { params }).pipe(
      tap(products => {
        this.productsSubject.next(products);
        this.loadingSubject.next(false);
      })
    );
  }

  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/categories`);
  }
}