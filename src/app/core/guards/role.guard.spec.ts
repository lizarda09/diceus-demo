import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
  afterEach(() => localStorage.removeItem('mockRole'));

  it('allows underwriters', () => {
    localStorage.setItem('mockRole', 'underwriter');
    const result = TestBed.runInInjectionContext(() => roleGuard({} as never, {} as never));
    expect(result).toBe(true);
  });

  it('allows viewers', () => {
    localStorage.setItem('mockRole', 'viewer');
    const result = TestBed.runInInjectionContext(() => roleGuard({} as never, {} as never));
    expect(result).toBe(true);
  });
});
