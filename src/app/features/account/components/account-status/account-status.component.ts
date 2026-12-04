import { CommonModule } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Account } from '../../../../core/models/dashboard.models';

@Component({
  standalone: true,
  selector: 'app-account-status',
  imports: [CommonModule],
  templateUrl: './account-status.component.html',
  styleUrl: './account-status.component.scss',
})
export class AccountStatusComponent {
  readonly account = input.required<Account>();
  readonly lifecycleSteps = [
    $localize`Submitted`,
    $localize`Review`,
    $localize`Quote`,
    $localize`Bind`,
    $localize`Issue`,
    $localize`Renew`,
  ];
  readonly complianceChecks = [
    $localize`KYC verification`,
    $localize`Required documentation`,
    $localize`Regulatory approval`,
    $localize`Financial verification`,
  ];

  readonly statusStepIndex = computed(() => {
    const status = this.account().status;
    if (status === 'Under Review') return 1;
    if (status === 'Inactive') return 5;
    return 4;
  });
}
