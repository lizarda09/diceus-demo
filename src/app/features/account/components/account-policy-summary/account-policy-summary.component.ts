import { CommonModule } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { Policy } from '../../../../core/models/dashboard.models';
import { localizeLineOfBusiness, localizeStatus } from '../../../../core/i18n/display-labels';
import { LocaleFormattingService } from '../../../../core/i18n/locale-formatting.service';

@Component({
  standalone: true,
  selector: 'app-account-policy-summary',
  imports: [CommonModule],
  templateUrl: './account-policy-summary.component.html',
  styleUrl: './account-policy-summary.component.scss',
})
export class AccountPolicySummaryComponent {
  readonly policies = input<Policy[]>([]);
  readonly addPolicy = output<void>();
  readonly formatting = inject(LocaleFormattingService);

  lineOfBusinessLabel(line: string): string {
    return localizeLineOfBusiness(line);
  }

  statusLabel(status: string): string {
    return localizeStatus(status);
  }
}
