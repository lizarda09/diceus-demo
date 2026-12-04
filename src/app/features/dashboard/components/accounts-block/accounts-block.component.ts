import { CommonModule } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Account } from '../../../../core/models/dashboard.models';
import {
  localizeAppetite,
  localizeLineOfBusiness,
  localizeSegment,
  localizeStatus,
  localizeWinnability,
} from '../../../../core/i18n/display-labels';
import { LocaleFormattingService } from '../../../../core/i18n/locale-formatting.service';
import { ApiService } from '../../../../core/services/api.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  standalone: true,
  selector: 'app-accounts-block',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './accounts-block.component.html',
  styleUrl: './accounts-block.component.scss',
})
export class AccountsBlockComponent {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  readonly formatting = inject(LocaleFormattingService);

  readonly statusFilter = signal('All');
  readonly segmentFilter = signal('All');
  readonly searchText = signal('');
  readonly filtersOpen = signal(false);
  readonly groupBySegment = signal(false);
  readonly sortField = signal<'name' | 'premium' | 'renewalDate'>('name');
  readonly sortDirection = signal<'asc' | 'desc'>('asc');
  readonly page = signal(1);
  readonly pageSize = 4;
  readonly loading = signal(true);
  readonly accountDialogOpen = signal(false);
  readonly savingAccount = signal(false);
  readonly openAccountMenuId = signal<number | null>(null);
  readonly accountToDelete = signal<Account | null>(null);
  readonly deletingAccount = signal(false);
  readonly accounts = signal<Account[]>([]);
  readonly accountForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    segment: ['Mid-Market', Validators.required],
    lineOfBusiness: ['Property', Validators.required],
    broker: ['', Validators.required],
    owner: ['', Validators.required],
    renewalDate: ['', Validators.required],
    premium: [0, [Validators.required, Validators.min(1)]],
    address: ['', Validators.required],
  });

  readonly filteredAccounts = computed(() => {
    const status = this.statusFilter().toLowerCase();
    const segment = this.segmentFilter().toLowerCase();
    const query = this.searchText().trim().toLowerCase();
    const rows = this.accounts().filter(
      (account) =>
        (this.statusFilter() === 'All' || account.status.toLowerCase() === status) &&
        (this.segmentFilter() === 'All' || account.segment.toLowerCase() === segment) &&
        (!query ||
          `${account.name} ${account.lineOfBusiness} ${account.broker}`
            .toLowerCase()
            .includes(query)),
    );
    const direction = this.sortDirection() === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = a[this.sortField()],
        bv = b[this.sortField()];
      if (this.groupBySegment() && a.segment !== b.segment)
        return a.segment.localeCompare(b.segment);
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * direction;
      return String(av).localeCompare(String(bv)) * direction;
    });
  });
  readonly pagedAccounts = computed(() =>
    this.filteredAccounts().slice((this.page() - 1) * this.pageSize, this.page() * this.pageSize),
  );
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredAccounts().length / this.pageSize)),
  );

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.statusFilter.set(params.get('status') || 'All');
      this.segmentFilter.set(params.get('segment') || 'All');
      this.sortField.set((params.get('sort') as 'name' | 'premium' | 'renewalDate') || 'name');
      this.sortDirection.set((params.get('direction') as 'asc' | 'desc') || 'asc');
      this.page.set(Number(params.get('page') || 1));
      this.searchText.set(params.get('q') || '');
      this.groupBySegment.set(params.get('group') === 'segment');
    });
    this.api
      .accounts()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (accounts) => this.accounts.set(accounts),
        error: () =>
          this.toast.show($localize`Could not load accounts. Please try again.`, 'error'),
      });
  }

  setStatus(value: string): void {
    this.statusFilter.set(value);
    this.page.set(1);
    this.syncQuery();
  }
  setSegment(value: string): void {
    this.segmentFilter.set(value);
    this.page.set(1);
    this.syncQuery();
  }
  setSearch(value: string): void {
    this.searchText.set(value);
    this.page.set(1);
    this.syncQuery();
  }
  toggleGroup(): void {
    this.groupBySegment.update((value) => !value);
    this.syncQuery();
  }
  openAccountDialog(): void {
    this.accountForm.reset({
      name: '',
      segment: 'Mid-Market',
      lineOfBusiness: 'Property',
      broker: '',
      owner: '',
      renewalDate: '',
      premium: 0,
      address: '',
    });
    this.accountDialogOpen.set(true);
  }
  closeAccountDialog(): void {
    if (!this.savingAccount()) this.accountDialogOpen.set(false);
  }
  createAccount(): void {
    if (this.accountForm.invalid) {
      this.accountForm.markAllAsTouched();
      return;
    }

    const values = this.accountForm.getRawValue();
    const account: Omit<Account, 'id'> = {
      ...values,
      status: 'Under Review',
      ratedPremium: values.premium,
      riskScore: 50,
      lossRatio: 0,
      appetite: 'Medium',
      triage: 100,
      winnability: 50,
      premiumGrowth: 0,
      underwriter: values.owner,
      existingAccountNo: 'Pending',
      compliance: 'Pending',
    };
    this.savingAccount.set(true);
    this.api
      .addAccount(account)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.savingAccount.set(false)),
      )
      .subscribe({
        next: (created) => {
          this.accounts.update((rows) => [...rows, created]);
          this.statusFilter.set('All');
          this.segmentFilter.set('All');
          this.searchText.set('');
          const createdIndex = this.filteredAccounts().findIndex((row) => row.id === created.id);
          if (createdIndex >= 0) this.page.set(Math.floor(createdIndex / this.pageSize) + 1);
          this.accountDialogOpen.set(false);
          this.syncQuery();
          this.toast.show($localize`${created.name}:name: was added to My Accounts.`);
        },
        error: () =>
          this.toast.show($localize`Could not create account. Please try again.`, 'error'),
      });
  }
  setSort(field: 'name' | 'premium' | 'renewalDate'): void {
    this.sortDirection.set(
      this.sortField() === field && this.sortDirection() === 'asc' ? 'desc' : 'asc',
    );
    this.sortField.set(field);
    this.page.set(1);
    this.syncQuery();
  }
  changePage(value: number): void {
    this.page.set(value);
    this.syncQuery();
  }
  toggleAccountMenu(id: number, event: MouseEvent): void {
    event.stopPropagation();
    this.openAccountMenuId.update((current) => (current === id ? null : id));
  }
  closeAccountMenu(): void {
    this.openAccountMenuId.set(null);
  }
  requestAccountDelete(account: Account, event: MouseEvent): void {
    event.stopPropagation();
    this.closeAccountMenu();
    this.accountToDelete.set(account);
  }
  closeAccountDeleteDialog(): void {
    if (!this.deletingAccount()) this.accountToDelete.set(null);
  }
  deleteAccount(account: Account): void {
    if (this.deletingAccount() || this.accountToDelete()?.id !== account.id) return;
    this.deletingAccount.set(true);
    this.api
      .deleteAccount(account.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.deletingAccount.set(false)),
      )
      .subscribe({
        next: () => {
          this.accounts.update((rows) => rows.filter((row) => row.id !== account.id));
          this.accountToDelete.set(null);
          this.page.set(Math.min(this.page(), this.totalPages()));
          this.syncQuery();
          this.toast.show($localize`${account.name}:name: was deleted.`);
        },
        error: () =>
          this.toast.show(
            $localize`Could not delete ${account.name}:name:. Please try again.`,
            'error',
          ),
      });
  }
  accountCountLabel(count: number): string {
    return $localize`${count}:count: accounts`;
  }
  deleteConfirmation(accountName: string): string {
    return $localize`Delete ${accountName}:account: from My Accounts?`;
  }
  winnabilityLabel(value: number): string {
    return localizeWinnability(value);
  }
  statusLabel(status: string): string {
    return localizeStatus(status);
  }
  appetiteLabel(appetite: string): string {
    return localizeAppetite(appetite);
  }
  segmentLabel(segment: string): string {
    return localizeSegment(segment);
  }
  lineOfBusinessLabel(line: string): string {
    return localizeLineOfBusiness(line);
  }
  winnabilityDots(value: number): number {
    return value >= 80 ? 5 : value >= 65 ? 4 : 3;
  }

  private syncQuery(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        status: this.statusFilter(),
        segment: this.segmentFilter(),
        sort: this.sortField(),
        direction: this.sortDirection(),
        page: this.page(),
        q: this.searchText() || null,
        group: this.groupBySegment() ? 'segment' : null,
      },
      queryParamsHandling: '',
    });
  }
}
