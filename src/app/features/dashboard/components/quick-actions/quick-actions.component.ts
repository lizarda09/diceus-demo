import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToastService } from '../../../../core/services/toast.service';

type DashboardAction = 'newSubmission' | 'quoteBuilder' | 'riskModels' | 'documentsUpload';

@Component({
  standalone: true,
  selector: 'app-dashboard-quick-actions',
  imports: [CommonModule],
  templateUrl: './quick-actions.component.html',
  styleUrl: './quick-actions.component.scss',
})
export class QuickActionsComponent {
  private readonly toast = inject(ToastService);

  notifyAction(action: DashboardAction): void {
    const labels: Record<DashboardAction, string> = {
      newSubmission: $localize`New Submission`,
      quoteBuilder: $localize`Quote Builder`,
      riskModels: $localize`Risk Models`,
      documentsUpload: $localize`Documents Upload`,
    };
    this.toast.showAction(labels[action]);
  }
}
