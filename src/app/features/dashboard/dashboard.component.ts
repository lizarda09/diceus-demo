import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin } from 'rxjs';
import { NewsItem, PortfolioGoal, WorkItem } from '../../core/models/dashboard.models';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { AccountsBlockComponent } from './components/accounts-block/accounts-block.component';
import { MarketIntelligenceComponent } from './components/market-intelligence/market-intelligence.component';
import { PortfolioGoalsComponent } from './components/portfolio-goals/portfolio-goals.component';
import { QuickActionsComponent } from './components/quick-actions/quick-actions.component';
import { WorkQueueComponent } from './components/work-queue/work-queue.component';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    AccountsBlockComponent,
    MarketIntelligenceComponent,
    PortfolioGoalsComponent,
    QuickActionsComponent,
    WorkQueueComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly api = inject(ApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly workQueue = signal<WorkItem[]>([]);
  readonly news = signal<NewsItem[]>([]);
  readonly goals = signal<PortfolioGoal[]>([]);

  constructor() {
    forkJoin({
      workQueue: this.api.workQueue(),
      news: this.api.news(),
      goals: this.api.portfolioGoals(),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (data) => {
          this.workQueue.set(data.workQueue);
          this.news.set(data.news);
          this.goals.set(data.goals);
        },
        error: () =>
          this.toast.show($localize`Could not load dashboard data. Please try again.`, 'error'),
      });
  }
}
