import { TestBed } from '@angular/core/testing';
import { Policy } from '../../../../core/models/dashboard.models';
import { PoliciesBlockComponent } from './policies-block.component';

const svgPolicies: Policy[] = [
  {
    id: 5001,
    accountId: 101,
    policyNo: '17030212',
    lob: 'Marine Cargo',
    premium: 625000,
    status: 'Active',
    effective: '2026-06-30',
    expiration: '2027-06-30',
    expiringTech: 587500,
    expiringPremium: 605000,
    renewalToTech: 610000,
    renewalTech: 620000,
    renewalPremium: 625000,
    rateChange: 3.3,
    lossRatio: 22,
  },
  {
    id: 5002,
    accountId: 101,
    policyNo: '4631092',
    lob: 'General Liability',
    premium: 175000,
    status: 'Active',
    effective: '2026-06-30',
    expiration: '2027-06-30',
    expiringTech: 160000,
    expiringPremium: 165000,
    renewalToTech: 170000,
    renewalTech: 172500,
    renewalPremium: 175000,
    rateChange: 6.1,
    lossRatio: 55,
  },
  {
    id: 5003,
    accountId: 101,
    policyNo: '9182371',
    lob: 'Workers Comp',
    premium: 75000,
    status: 'Pending',
    effective: '',
    expiration: '',
    expiringTech: 0,
    expiringPremium: 0,
    renewalToTech: 73500,
    renewalTech: 75000,
    renewalPremium: 75000,
    rateChange: null,
    lossRatio: null,
  },
  {
    id: 5005,
    accountId: 101,
    policyNo: '5274936',
    lob: 'Umbrella',
    premium: 275000,
    status: 'Active',
    effective: '2026-03-13',
    expiration: '2027-03-13',
    expiringTech: 245000,
    expiringPremium: 250000,
    renewalToTech: 267500,
    renewalTech: 270000,
    renewalPremium: 275000,
    rateChange: 10,
    lossRatio: 78,
  },
];

describe('PoliciesBlockComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PoliciesBlockComponent] }).compileComponents();
  });

  it('renders the SVG columns and policy totals', () => {
    const fixture = TestBed.createComponent(PoliciesBlockComponent);
    fixture.componentRef.setInput('policies', svgPolicies);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(
      Array.from(element.querySelectorAll('thead th')).map((cell) => cell.textContent?.trim()),
    ).toEqual([
      'Line',
      'Eff. date',
      'Exp. date',
      'Status',
      'Expiring tech',
      'Expiring premium',
      'Renewal to tech',
      'Renewal tech',
      'Renewal premium',
      'Rate change',
      'Loss ratio',
      'Actions',
    ]);
    expect(element.querySelector('tfoot')?.textContent).toContain('$1,150,000');
    expect(element.querySelector('tfoot')?.textContent).toContain('6.9%');
    expect(element.querySelector('tfoot')?.textContent).toContain('58.3%');
    expect(element.querySelectorAll('tbody tr')).toHaveLength(4);
  });

  it('filters policies by status and search text', () => {
    const fixture = TestBed.createComponent(PoliciesBlockComponent);
    fixture.componentRef.setInput('policies', svgPolicies);
    fixture.detectChanges();

    fixture.componentInstance.setStatus('Pending');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Workers Comp');

    fixture.componentInstance.setStatus('All');
    fixture.componentInstance.setSearch('umbrella');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('5274936');
  });
});
