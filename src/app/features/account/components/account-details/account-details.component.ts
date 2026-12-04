import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import {
  Account,
  PerformancePoint,
  Recommendation,
} from '../../../../core/models/dashboard.models';
import { localizeSegment } from '../../../../core/i18n/display-labels';
import { LocaleFormattingService } from '../../../../core/i18n/locale-formatting.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  standalone: true,
  selector: 'app-account-details',
  imports: [CommonModule],
  templateUrl: './account-details.component.html',
  styleUrl: './account-details.component.scss',
})
export class AccountDetailsComponent {
  readonly account = input.required<Account>();
  readonly performance = input<PerformancePoint[]>([]);
  readonly recommendations = input<Recommendation[]>([]);

  private readonly toast = inject(ToastService);
  readonly formatting = inject(LocaleFormattingService);

  readonly chartRange = signal<'6M' | '12M'>('6M');
  readonly selectedPoint = signal<PerformancePoint | null>(null);
  readonly appliedRecommendations = signal<Set<number>>(new Set());

  readonly strengths = computed(() =>
    this.recommendations().filter((item) => item.kind === 'strength'),
  );
  readonly risks = computed(() => this.recommendations().filter((item) => item.kind === 'risk'));
  readonly actions = computed(() =>
    this.recommendations().filter((item) => item.kind === 'action'),
  );
  readonly chartPoints = computed(() => {
    const data = this.performance();
    return this.chartRange() === '6M' ? data.slice(-6) : data.slice(-12);
  });
  readonly plottedPoints = computed(() => {
    const points = this.chartPoints();
    if (!points.length) return [];
    const values = points.map((point) => point.premium);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    return points.map((point, index) => ({
      ...point,
      x: points.length === 1 ? 280 : 60 + (index * 440) / (points.length - 1),
      y: 132 - ((point.premium - min) / range) * 96,
    }));
  });
  readonly chartPath = computed(() =>
    this.plottedPoints()
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
      .join(' '),
  );
  readonly chartAreaPath = computed(() => {
    const points = this.plottedPoints();
    if (!points.length) return '';
    return `${this.chartPath()} L ${points[points.length - 1].x} 142 L ${points[0].x} 142 Z`;
  });
  readonly chartMinimum = computed(() =>
    Math.min(...this.chartPoints().map((point) => point.premium)),
  );
  readonly chartMaximum = computed(() =>
    Math.max(...this.chartPoints().map((point) => point.premium)),
  );

  selectChartPoint(point: PerformancePoint): void {
    this.selectedPoint.set(point);
  }

  setChartRange(range: string): void {
    if (range === '6M' || range === '12M') this.chartRange.set(range);
    this.selectedPoint.set(null);
  }

  applyRecommendation(item: Recommendation): void {
    this.appliedRecommendations.update((current) => new Set(current).add(item.id));
    this.toast.show($localize`Recommendation added to the account follow-up list.`);
  }

  scoreSummary(value: number): string {
    return $localize`${this.formatting.percent(value)}:score: · Very Strong`;
  }

  chartPointAriaLabel(point: PerformancePoint): string {
    return $localize`${this.formatting.month(point.period)}:month: ${point.period.slice(0, 4)}:year:: ${this.formatting.currency(point.premium)}:premium:`;
  }

  chartPointTitle(point: PerformancePoint): string {
    return this.chartPointAriaLabel(point);
  }

  chartDescription(accountName: string): string {
    return $localize`Monthly written premium for ${accountName}:account:. Select a point to inspect its value.`;
  }

  selectedPointLabel(point: PerformancePoint): string {
    return $localize`${this.formatting.currency(point.premium)}:premium: · ${this.formatting.month(point.period)}:month: ${point.period.slice(0, 4)}:year:`;
  }

  topPositionLabel(value: number): string {
    return $localize`Top ${this.formatting.percent(value)}:percent:`;
  }

  peerGroupLabel(segment: string): string {
    return $localize`Peer group · ${this.segmentLabel(segment)}:segment:`;
  }

  private segmentLabel(segment: string): string {
    return localizeSegment(segment);
  }
}
