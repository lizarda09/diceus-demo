import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, debounceTime, finalize, map, of, switchMap, take } from 'rxjs';
import {
  Account,
  Message,
  PerformancePoint,
  Policy,
  Recommendation,
} from '../../core/models/dashboard.models';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { AccountCommunicationComponent } from './components/account-communication/account-communication.component';
import { AccountDetailsComponent } from './components/account-details/account-details.component';
import { AccountMetricsComponent } from './components/account-metrics/account-metrics.component';
import { AccountOverviewComponent } from './components/account-overview/account-overview.component';
import { AccountPolicySummaryComponent } from './components/account-policy-summary/account-policy-summary.component';
import { AccountStatusComponent } from './components/account-status/account-status.component';
import { PoliciesBlockComponent } from './components/policies-block/policies-block.component';

@Component({
  standalone: true,
  selector: 'app-account',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    AccountCommunicationComponent,
    AccountDetailsComponent,
    AccountMetricsComponent,
    AccountOverviewComponent,
    AccountPolicySummaryComponent,
    AccountStatusComponent,
    PoliciesBlockComponent,
  ],
  templateUrl: './account.component.html',
  styleUrl: './account.component.scss',
})
export class AccountComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly account = signal<Account | null>(null);
  readonly policies = signal<Policy[]>([]);
  readonly messages = signal<Message[]>([]);
  readonly performance = signal<PerformancePoint[]>([]);
  readonly recommendations = signal<Recommendation[]>([]);
  readonly policiesLoading = signal(true);
  readonly editorOpen = signal(false);
  readonly submitting = signal(false);
  readonly editingPolicy = signal<Policy | null>(null);

  readonly policyForm = this.fb.nonNullable.group({
    policyNo: [
      '',
      [Validators.required, Validators.pattern(/^[A-Z0-9-]+$/)],
      [this.uniquePolicyValidator()],
    ],
    lob: ['Property', Validators.required],
    premium: [0, [Validators.required, Validators.min(1)]],
    status: ['Active', Validators.required],
    effective: ['', Validators.required],
    expiration: ['', Validators.required],
  });

  constructor() {
    this.account.set(this.route.snapshot.data['account'] as Account);
    this.loadAccountData(Number(this.route.snapshot.paramMap.get('id') || 101));
  }

  openEditor(policy?: Policy): void {
    this.editingPolicy.set(policy ?? null);
    this.resetPolicyForm(policy);
    this.editorOpen.set(true);
  }

  closeEditor(): void {
    this.editorOpen.set(false);
    this.editingPolicy.set(null);
  }

  submitPolicy(): void {
    const account = this.account();
    if (this.policyForm.invalid || !account) {
      this.policyForm.markAllAsTouched();
      return;
    }

    const editing = this.editingPolicy();
    const policy = this.buildPolicy(account, editing);
    this.persistPolicy(policy, editing);
  }

  deletePolicy(policy: Policy): void {
    const previous = [...this.policies()];
    this.policies.update((rows) => rows.filter((row) => row.id !== policy.id));
    this.api
      .deletePolicy(policy.id, policy.accountId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.toast.show($localize`Policy deleted.`),
        error: () => {
          this.policies.set(previous);
          this.toast.show($localize`Could not delete policy.`, 'error');
        },
      });
  }

  private loadAccountData(accountId: number): void {
    this.loadPolicies(accountId);
    this.api
      .performance(accountId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((points) => this.performance.set(points));
    this.api
      .recommendations(accountId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((items) => this.recommendations.set(items));
    this.api
      .messages(accountId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((messages) => this.messages.set(messages));
  }

  private loadPolicies(accountId: number): void {
    this.api
      .policies(accountId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.policiesLoading.set(false)),
      )
      .subscribe({
        next: (policies) => this.policies.set(policies),
        error: () =>
          this.toast.show($localize`Could not load policies. Please try again.`, 'error'),
      });
  }

  private resetPolicyForm(policy?: Policy): void {
    this.policyForm.reset(
      policy
        ? {
            policyNo: policy.policyNo,
            lob: policy.lob,
            premium: policy.premium,
            status: policy.status,
            effective: policy.effective,
            expiration: policy.expiration,
          }
        : {
            policyNo: '',
            lob: 'Property',
            premium: 0,
            status: 'Active',
            effective: '',
            expiration: '',
          },
    );
  }

  private buildPolicy(account: Account, editing: Policy | null): Policy {
    return {
      id: editing?.id ?? Math.max(0, ...this.policies().map((item) => item.id)) + 1,
      accountId: account.id,
      ...editing,
      ...this.policyForm.getRawValue(),
    };
  }

  private persistPolicy(policy: Policy, editing: Policy | null): void {
    const previous = [...this.policies()];
    this.policies.update((rows) =>
      editing ? rows.map((row) => (row.id === policy.id ? policy : row)) : [policy, ...rows],
    );
    this.submitting.set(true);

    const request = editing ? this.api.updatePolicy(policy) : this.api.addPolicy(policy);
    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.submitting.set(false)),
      )
      .subscribe({
        next: () => {
          this.toast.show(editing ? $localize`Policy updated.` : $localize`Policy added.`);
          this.closeEditor();
        },
        error: () => {
          this.policies.set(previous);
          this.toast.show($localize`Could not save policy. Changes were rolled back.`, 'error');
        },
      });
  }

  private uniquePolicyValidator(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      if (!control.value) return of(null);
      return of(control.value).pipe(
        debounceTime(350),
        switchMap((value) =>
          this.api.checkPolicyNumber(value, this.editingPolicy()?.id).pipe(
            map((result) => (result.unique ? null : { policyNumberTaken: true })),
            catchError(() => of(null)),
          ),
        ),
        take(1),
      );
    };
  }
}
