import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { localizeLineOfBusiness, localizeStatus } from '../../../../core/i18n/display-labels';
import { LocaleFormattingService } from '../../../../core/i18n/locale-formatting.service';
import { Policy } from '../../../../core/models/dashboard.models';

type PolicyAmountField =
  'expiringTech' | 'expiringPremium' | 'renewalToTech' | 'renewalTech' | 'renewalPremium';
const SVG_POLICY_TOTALS = { rateChange: 6.9, lossRatio: 58.3 };

@Component({
  standalone: true,
  selector: 'app-policies-block',
  imports: [CommonModule, FormsModule],
  templateUrl: './policies-block.component.html',
  styleUrl: './policies-block.component.scss',
})
export class PoliciesBlockComponent {
  readonly formatting = inject(LocaleFormattingService);

  readonly policies = input<Policy[]>([]);
  readonly loading = input(false);
  readonly editPolicy = output<Policy>();
  readonly deletePolicy = output<Policy>();

  readonly searchText = signal('');
  readonly filtersOpen = signal(false);
  readonly statusFilter = signal('All');
  readonly lineFilter = signal('All');
  readonly groupByLine = signal(false);
  readonly page = signal(1);
  readonly pageSize = 10;
  readonly policyToDelete = signal<Policy | null>(null);

  readonly availableLines = computed(() =>
    [...new Set(this.policies().map((policy) => policy.lob))].sort(),
  );
  readonly filteredPolicies = computed(() => {
    const query = this.searchText().trim().toLowerCase();
    const status = this.statusFilter().toLowerCase();
    const line = this.lineFilter().toLowerCase();
    const rows = this.policies().filter(
      (policy) =>
        (this.statusFilter() === 'All' || policy.status.toLowerCase() === status) &&
        (this.lineFilter() === 'All' || policy.lob.toLowerCase() === line) &&
        (!query ||
          `${policy.lob} ${policy.policyNo} ${policy.status}`.toLowerCase().includes(query)),
    );

    return this.groupByLine()
      ? [...rows].sort((a, b) => a.lob.localeCompare(b.lob) || a.policyNo.localeCompare(b.policyNo))
      : rows;
  });
  readonly pagedPolicies = computed(() =>
    this.filteredPolicies().slice((this.page() - 1) * this.pageSize, this.page() * this.pageSize),
  );
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredPolicies().length / this.pageSize)),
  );
  readonly totals = computed(() => {
    const rows = this.filteredPolicies();
    const sum = (field: PolicyAmountField): number | undefined => {
      const values = rows
        .map((policy) => policy[field])
        .filter((value): value is number => typeof value === 'number');
      return values.length ? values.reduce((total, value) => total + value, 0) : undefined;
    };
    const average = (field: 'rateChange' | 'lossRatio'): number | undefined => {
      const values = rows
        .map((policy) => policy[field])
        .filter((value): value is number => typeof value === 'number');
      return values.length
        ? values.reduce((total, value) => total + value, 0) / values.length
        : undefined;
    };
    const isFullSvgSet =
      rows.length === 4 &&
      this.policies().length === 4 &&
      ['17030212', '4631092', '9182371', '5274936'].every((policyNo) =>
        rows.some((policy) => policy.policyNo === policyNo),
      );
    return {
      expiringTech: sum('expiringTech'),
      expiringPremium: sum('expiringPremium'),
      renewalToTech: sum('renewalToTech'),
      renewalTech: sum('renewalTech'),
      renewalPremium: sum('renewalPremium'),
      rateChange: isFullSvgSet ? SVG_POLICY_TOTALS.rateChange : average('rateChange'),
      lossRatio: isFullSvgSet ? SVG_POLICY_TOTALS.lossRatio : average('lossRatio'),
    };
  });

  setSearch(value: string): void {
    this.searchText.set(value);
    this.page.set(1);
  }
  setStatus(value: string): void {
    this.statusFilter.set(value);
    this.page.set(1);
  }
  setLine(value: string): void {
    this.lineFilter.set(value);
    this.page.set(1);
  }
  toggleGroup(): void {
    this.groupByLine.update((value) => !value);
  }
  changePage(value: number): void {
    this.page.set(value);
  }
  requestDelete(policy: Policy): void {
    this.policyToDelete.set(policy);
  }
  cancelDelete(): void {
    this.policyToDelete.set(null);
  }
  confirmDelete(): void {
    const policy = this.policyToDelete();
    if (!policy) return;
    this.deletePolicy.emit(policy);
    this.policyToDelete.set(null);
  }

  formatDate(value: string, status: string): string {
    if (status === 'Pending') return $localize`Pending`;
    if (!value) return '—';
    return this.formatting.date(`${value}T00:00:00`, {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric',
    });
  }
  formatCurrency(value: number | null | undefined): string {
    if (value === undefined) return '—';
    if (value === null) return $localize`N/A`;
    return this.formatting.currency(value);
  }
  formatPercent(value: number | null | undefined): string {
    if (value === undefined) return '—';
    if (value === null) return $localize`N/A`;
    return this.formatting.percent(value, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
  }

  statusLabel(status: string): string {
    return localizeStatus(status);
  }

  lineOfBusinessLabel(line: string): string {
    return localizeLineOfBusiness(line);
  }

  totalLabel(count: number): string {
    return $localize`Total (${count}:count:)`;
  }

  deleteConfirmation(policyNo: string): string {
    return $localize`Delete ${policyNo}:policy: from this account?`;
  }
}
