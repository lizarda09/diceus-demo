import { inject, Injectable, LOCALE_ID } from '@angular/core';

export interface PercentFormattingOptions {
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
}

const DEFAULT_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
};

@Injectable({ providedIn: 'root' })
export class LocaleFormattingService {
  private readonly locale = inject(LOCALE_ID);

  currency(value: number): string {
    return new Intl.NumberFormat(this.locale, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  }

  percent(value: number, options: PercentFormattingOptions = {}): string {
    return new Intl.NumberFormat(this.locale, {
      style: 'percent',
      maximumFractionDigits: 1,
      ...options,
    }).format(value / 100);
  }

  date(value: string, options: Intl.DateTimeFormatOptions = DEFAULT_DATE_FORMAT): string {
    return new Intl.DateTimeFormat(this.locale, options).format(new Date(value));
  }

  month(period: string): string {
    return this.date(`${period}-01T00:00:00`, { month: 'short' });
  }
}
