import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';
import { PortfolioGoal } from '../../../../core/models/dashboard.models';

@Component({
  standalone: true,
  selector: 'app-dashboard-portfolio-goals',
  imports: [CommonModule],
  templateUrl: './portfolio-goals.component.html',
  styleUrl: './portfolio-goals.component.scss',
})
export class PortfolioGoalsComponent {
  readonly goals = input<PortfolioGoal[]>([]);

  goalValueText(goal: PortfolioGoal): string {
    return $localize`${goal.actualLabel}:actual: of ${goal.targetLabel}:target:`;
  }

  goalAriaLabel(goal: PortfolioGoal): string {
    return $localize`${goal.name}:goal: ${goal.actualLabel}:actual:, ${goal.targetLabel}:target:`;
  }
}
