import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { localizeStatus } from '../../../../core/i18n/display-labels';
import { LocaleFormattingService } from '../../../../core/i18n/locale-formatting.service';
import { WorkItem } from '../../../../core/models/dashboard.models';
import { ToastService } from '../../../../core/services/toast.service';

type WorkQueueTab = WorkItem['queueGroup'];

@Component({
  standalone: true,
  selector: 'app-dashboard-work-queue',
  imports: [CommonModule],
  templateUrl: './work-queue.component.html',
  styleUrl: './work-queue.component.scss',
})
export class WorkQueueComponent {
  readonly items = input<WorkItem[]>([]);
  readonly formatting = inject(LocaleFormattingService);

  private readonly toast = inject(ToastService);

  readonly activeTab = signal<WorkQueueTab>('Assigned');
  readonly visibleItems = computed(() =>
    this.items().filter((item) => item.queueGroup === this.activeTab()),
  );
  readonly queueCounts = computed(() => ({
    Assigned: this.items().filter((item) => item.queueGroup === 'Assigned').length,
    Pending: this.items().filter((item) => item.queueGroup === 'Pending').length,
    Referral: this.items().filter((item) => item.queueGroup === 'Referral').length,
  }));

  setActiveTab(tab: WorkQueueTab): void {
    this.activeTab.set(tab);
  }

  statusLabel(status: string): string {
    return localizeStatus(status);
  }

  tabLabel(tab: WorkQueueTab): string {
    const count = this.queueCounts()[tab];
    switch (tab) {
      case 'Assigned':
        return $localize`Assigned to me (${count}:count:)`;
      case 'Pending':
        return $localize`Pending Review (${count}:count:)`;
      case 'Referral':
        return $localize`Referrals (${count}:count:)`;
    }
  }

  notifyItemActions(account: string): void {
    this.toast.showAction($localize`More actions for ${account}:account:`);
  }
}
