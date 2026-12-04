import { Injectable, signal } from '@angular/core';

export interface Toast {
  message: string;
  kind: 'success' | 'error';
  title: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toast = signal<Toast | null>(null);

  private timeoutId: number | undefined;

  show(message: string, kind: Toast['kind'] = 'success', title?: string): void {
    if (this.timeoutId !== undefined) window.clearTimeout(this.timeoutId);
    this.toast.set({
      message,
      kind,
      title: title ?? (kind === 'error' ? $localize`Something went wrong` : $localize`Success`),
    });
    this.timeoutId = window.setTimeout(() => this.dismiss(), 3500);
  }

  showAction(action: string): void {
    this.show($localize`${action}:action: selected (demo).`, 'success', $localize`Demo action`);
  }

  dismiss(): void {
    if (this.timeoutId !== undefined) window.clearTimeout(this.timeoutId);
    this.timeoutId = undefined;
    this.toast.set(null);
  }
}
