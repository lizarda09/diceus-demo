import { Component, DestroyRef, inject, signal } from '@angular/core';
import { NavigationEnd, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { ToastService } from './core/services/toast.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgIf, FormsModule],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly toastService = inject(ToastService);
  readonly toast = this.toastService.toast;
  readonly searchText = signal('');
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly isAccountsRoute = signal(this.router.url.startsWith('/accounts/'));

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) =>
        this.isAccountsRoute.set(event.urlAfterRedirects.startsWith('/accounts/')),
      );

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.searchText.set(params.get('q') ?? '');
    });
  }

  search(value: string): void {
    this.searchText.set(value);
    this.router.navigate(['/dashboard'], {
      queryParams: { q: value || null },
      queryParamsHandling: 'merge',
    });
  }

  notifyAction(action: 'profile' | 'brokers' | 'submissions' | 'organizations'): void {
    const labels = {
      profile: $localize`Profile`,
      brokers: $localize`Brokers`,
      submissions: $localize`Submissions`,
      organizations: $localize`Organizations`,
    };
    this.toastService.showAction(labels[action]);
  }

  dismissToast(): void {
    this.toastService.dismiss();
  }
}
