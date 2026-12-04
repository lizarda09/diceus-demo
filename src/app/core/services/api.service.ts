import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, isDevMode } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import {
  Account,
  Message,
  NewsItem,
  PerformancePoint,
  Policy,
  PortfolioGoal,
  Recommendation,
  WorkItem,
} from '../models/dashboard.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = isDevMode() ? 'http://localhost:3001' : '/api';
  private readonly cache = new Map<string, Observable<unknown>>();

  private cached<T>(key: string, request: Observable<T>): Observable<T> {
    if (!this.cache.has(key))
      this.cache.set(key, request.pipe(shareReplay({ bufferSize: 1, refCount: false })));
    return this.cache.get(key) as Observable<T>;
  }

  accounts(params: Record<string, string | number> = {}): Observable<Account[]> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(
      ([key, value]) => (httpParams = httpParams.set(key, String(value))),
    );
    return this.http.get<Account[]>(`${this.baseUrl}/accounts`, { params: httpParams });
  }
  account(id: number): Observable<Account> {
    return this.http.get<Account>(`${this.baseUrl}/accounts/${id}`);
  }
  addAccount(account: Omit<Account, 'id'>): Observable<Account> {
    return this.http.post<Account>(`${this.baseUrl}/accounts`, account);
  }
  deleteAccount(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/accounts/${id}`);
  }
  policies(accountId?: number): Observable<Policy[]> {
    const params = accountId ? new HttpParams().set('accountId', accountId) : undefined;
    return this.cached(
      `policies:${accountId ?? 'all'}`,
      this.http.get<Policy[]>(`${this.baseUrl}/policies`, { params }),
    );
  }
  workQueue(): Observable<WorkItem[]> {
    return this.cached('workQueue', this.http.get<WorkItem[]>(`${this.baseUrl}/workQueue`));
  }
  news(): Observable<NewsItem[]> {
    return this.cached('news', this.http.get<NewsItem[]>(`${this.baseUrl}/news`));
  }
  portfolioGoals(): Observable<PortfolioGoal[]> {
    return this.cached('goals', this.http.get<PortfolioGoal[]>(`${this.baseUrl}/portfolioGoals`));
  }
  performance(accountId: number): Observable<PerformancePoint[]> {
    return this.cached(
      `performance:${accountId}`,
      this.http.get<PerformancePoint[]>(`${this.baseUrl}/performance`, {
        params: new HttpParams()
          .set('accountId', accountId)
          .set('_sort', 'period')
          .set('_order', 'asc'),
      }),
    );
  }
  recommendations(accountId: number): Observable<Recommendation[]> {
    return this.cached(
      `recommendations:${accountId}`,
      this.http.get<Recommendation[]>(`${this.baseUrl}/recommendations`, {
        params: new HttpParams().set('accountId', accountId),
      }),
    );
  }
  messages(accountId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.baseUrl}/messages`, {
      params: new HttpParams().set('accountId', accountId),
    });
  }
  checkPolicyNumber(policyNo: string, excludeId?: number): Observable<{ unique: boolean }> {
    let params = new HttpParams().set('policyNo', policyNo);
    if (excludeId) params = params.set('excludeId', excludeId);
    return this.http.get<{ unique: boolean }>(`${this.baseUrl}/policies/check-unique`, { params });
  }
  updatePolicy(policy: Policy): Observable<Policy> {
    this.cache.delete(`policies:${policy.accountId}`);
    this.cache.delete('policies:all');
    return this.http.put<Policy>(`${this.baseUrl}/policies/${policy.id}`, policy);
  }
  addPolicy(policy: Policy): Observable<Policy> {
    this.cache.delete(`policies:${policy.accountId}`);
    this.cache.delete('policies:all');
    return this.http.post<Policy>(`${this.baseUrl}/policies`, policy);
  }
  deletePolicy(id: number, accountId: number): Observable<void> {
    this.cache.delete(`policies:${accountId}`);
    this.cache.delete('policies:all');
    return this.http.delete<void>(`${this.baseUrl}/policies/${id}`);
  }
}
