import { CommonModule } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Account, Policy } from '../../../../core/models/dashboard.models';
import { localizeLineOfBusiness } from '../../../../core/i18n/display-labels';
import { LocaleFormattingService } from '../../../../core/i18n/locale-formatting.service';

@Component({
  standalone: true,
  selector: 'app-account-metrics',
  imports: [CommonModule],
  templateUrl: './account-metrics.component.html',
  styleUrl: './account-metrics.component.scss',
})
export class AccountMetricsComponent {
  readonly account = input.required<Account>();
  readonly policies = input<Policy[]>([]);
  readonly formatting = inject(LocaleFormattingService);

  readonly premiumTotal = computed(() =>
    this.policies()
      .filter((policy) => policy.lob !== 'Umbrella')
      .reduce((sum, policy) => sum + (policy.renewalPremium ?? policy.premium), 0),
  );
  readonly exposureBreakdown = computed(() => {
    const totals = new Map<string, number>();
    this.policies()
      .filter((policy) => policy.lob !== 'Umbrella')
      .forEach((policy) =>
        totals.set(
          policy.lob,
          (totals.get(policy.lob) ?? 0) + (policy.renewalPremium ?? policy.premium),
        ),
      );
    const total = this.premiumTotal() || 1;
    return [...totals.entries()].map(([lob, premium]) => ({
      lob,
      premium,
      percent: Math.round((premium / total) * 1000) / 10,
    }));
  });

  lineOfBusinessLabel(line: string): string {
    return localizeLineOfBusiness(line);
  }

  lossRatioLabel(value: number): string {
    return $localize`${this.formatting.percent(value)}:percent: loss ratio`;
  }

  writtenPremiumLabel(value: number): string {
    return $localize`${this.formatting.currency(value)}:amount: written premium`;
  }

  exposureAriaLabel(line: string): string {
    return $localize`${line}:line: exposure`;
  }
}
