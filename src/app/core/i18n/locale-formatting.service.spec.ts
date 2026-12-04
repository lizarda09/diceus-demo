import { TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { LocaleFormattingService } from './locale-formatting.service';

describe('LocaleFormattingService', () => {
  let formatting: LocaleFormattingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_ID, useValue: 'en-US' }],
    });
    formatting = TestBed.inject(LocaleFormattingService);
  });

  it('formats currency and percentage values consistently', () => {
    expect(formatting.currency(123456)).toBe('$123,456');
    expect(formatting.percent(58.3)).toBe('58.3%');
    expect(formatting.percent(58.3, { maximumFractionDigits: 0 })).toBe('58%');
  });

  it('supports date-only and month labels in the supplied locale', () => {
    expect(
      formatting.date('2026-03-13', {
        month: 'numeric',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      }),
    ).toBe('3/13/2026');
    expect(formatting.month('2026-03')).toBe('Mar');
  });
});
