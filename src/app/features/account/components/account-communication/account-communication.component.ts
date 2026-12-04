import { CommonModule } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Message } from '../../../../core/models/dashboard.models';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  standalone: true,
  selector: 'app-account-communication',
  imports: [CommonModule],
  templateUrl: './account-communication.component.html',
  styleUrl: './account-communication.component.scss',
})
export class AccountCommunicationComponent {
  readonly messages = input<Message[]>([]);
  private readonly toast = inject(ToastService);

  notifyRecentMessages(): void {
    this.toast.showAction($localize`Recent messages`);
  }

  notifyReplies(): void {
    this.toast.showAction($localize`Replies`);
  }

  notifyOpenAttachment(file: string): void {
    this.toast.showAction($localize`Open ${file}:file:`);
  }

  notifyReply(): void {
    this.toast.showAction($localize`Reply to message`);
  }
}
