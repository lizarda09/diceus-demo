import { CommonModule } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Account } from '../../../../core/models/dashboard.models';
import { localizeCompliance } from '../../../../core/i18n/display-labels';
import { LocaleFormattingService } from '../../../../core/i18n/locale-formatting.service';

@Component({
  standalone: true,
  selector: 'app-account-overview',
  imports: [CommonModule],
  templateUrl: './account-overview.component.html',
  styleUrl: './account-overview.component.scss',
})
export class AccountOverviewComponent {
  readonly account = input.required<Account>();
  readonly formatting = inject(LocaleFormattingService);

  accountReviewLabel(status: string): string {
    return status === 'Active' ? $localize`Renewal review` : $localize`Account review`;
  }

  lossControlLabel(lossRatio: number): string {
    return lossRatio > 45 ? $localize`Loss control required` : $localize`Loss control clear`;
  }

  lossRatioLabel(value: number): string {
    return $localize`${this.formatting.percent(value)}:percent: loss ratio`;
  }

  complianceLabel(compliance: string): string {
    return compliance === 'Compliant'
      ? $localize`Compliance current`
      : $localize`Compliance review`;
  }

  complianceValueLabel(value: string): string {
    return localizeCompliance(value);
  }
}
