import { CommonModule } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { LocaleFormattingService } from '../../../../core/i18n/locale-formatting.service';
import { NewsItem } from '../../../../core/models/dashboard.models';

@Component({
  standalone: true,
  selector: 'app-dashboard-market-intelligence',
  imports: [CommonModule],
  templateUrl: './market-intelligence.component.html',
  styleUrl: './market-intelligence.component.scss',
})
export class MarketIntelligenceComponent {
  readonly items = input<NewsItem[]>([]);
  readonly formatting = inject(LocaleFormattingService);
}
