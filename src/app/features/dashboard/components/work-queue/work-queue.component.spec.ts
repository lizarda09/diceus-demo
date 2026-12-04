import { TestBed } from '@angular/core/testing';
import { WorkItem } from '../../../../core/models/dashboard.models';
import { WorkQueueComponent } from './work-queue.component';

const items: WorkItem[] = [
  {
    id: 1,
    originator: 'Jordan Lee',
    type: 'Renewal',
    line: 'Property',
    account: 'Northstar',
    createdAt: '2026-03-13',
    initial: 'JL',
    status: 'Active',
    queueGroup: 'Assigned',
  },
  {
    id: 2,
    originator: 'Avery Chen',
    type: 'Submission',
    line: 'Cyber',
    account: 'Contoso',
    createdAt: '2026-03-14',
    initial: 'AC',
    status: 'Pending Review',
    queueGroup: 'Pending',
  },
];

describe('WorkQueueComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [WorkQueueComponent] }).compileComponents();
  });

  it('shows only the active queue and updates when a tab is selected', () => {
    const fixture = TestBed.createComponent(WorkQueueComponent);
    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Northstar');

    fixture.componentInstance.setActiveTab('Pending');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Contoso');
  });
});
