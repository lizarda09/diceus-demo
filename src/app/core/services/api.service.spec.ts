import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Account } from '../models/dashboard.models';
import { ApiService } from './api.service';

describe('ApiService', () => {
  let api: ApiService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('fetches accounts', () => {
    api.accounts({ status: 'Active' }).subscribe();
    const req = http.expectOne(
      (request) => request.url.endsWith('/accounts') && request.params.get('status') === 'Active',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('creates an account', () => {
    const account: Omit<Account, 'id'> = {
      name: 'New Account',
      status: 'Under Review',
      segment: 'Mid-Market',
      owner: 'Jane Doe',
      lineOfBusiness: 'Property',
      premium: 100000,
      ratedPremium: 100000,
      renewalDate: '2027-06-30',
      riskScore: 50,
      lossRatio: 0,
      appetite: 'Medium',
      triage: 100,
      winnability: 50,
      premiumGrowth: 0,
      broker: 'Example Broker',
      underwriter: 'Jane Doe',
      existingAccountNo: 'Pending',
      compliance: 'Pending',
      address: '1 Market Street',
    };
    api.addAccount(account).subscribe((created) => expect(created.id).toBe(105));
    const req = http.expectOne('http://localhost:3001/accounts');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(account);
    req.flush({ id: 105, ...account });
  });

  it('deletes an account', () => {
    api.deleteAccount(101).subscribe();
    const req = http.expectOne('http://localhost:3001/accounts/101');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('caches work queue requests', () => {
    api.workQueue().subscribe();
    api.workQueue().subscribe();
    const requests = http.match((request) => request.url.endsWith('/workQueue'));
    expect(requests.length).toBe(1);
    requests[0].flush([]);
  });

  it('checks policy uniqueness', () => {
    api.checkPolicyNumber('PL-2025-9999').subscribe((result) => expect(result.unique).toBe(true));
    const req = http.expectOne(
      (request) =>
        request.url.endsWith('/policies/check-unique') &&
        request.params.get('policyNo') === 'PL-2025-9999',
    );
    req.flush({ unique: true });
  });

  it('fetches account performance history in period order', () => {
    api.performance(101).subscribe();
    const req = http.expectOne(
      (request) =>
        request.url.endsWith('/performance') &&
        request.params.get('accountId') === '101' &&
        request.params.get('_sort') === 'period',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });
});
