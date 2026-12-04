import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('starts without a toast', () => {
    expect(TestBed.inject(ToastService).toast()).toBeNull();
  });

  it('shows an error toast', () => {
    const service = TestBed.inject(ToastService);
    service.show('Failed', 'error');
    expect(service.toast()?.kind).toBe('error');
  });

  it('shows a success toast by default', () => {
    const service = TestBed.inject(ToastService);
    service.show('Saved');
    expect(service.toast()?.message).toBe('Saved');
    service.dismiss();
  });

  it('shows a demo toast for an unavailable action', () => {
    const service = TestBed.inject(ToastService);
    service.showAction('Quote Builder');

    expect(service.toast()?.message).toBe('Quote Builder selected (demo).');
    expect(service.toast()?.title).toBe('Demo action');
    service.dismiss();
  });

  it('dismisses the current toast', () => {
    const service = TestBed.inject(ToastService);
    service.show('Saved');

    service.dismiss();

    expect(service.toast()).toBeNull();
  });
});
