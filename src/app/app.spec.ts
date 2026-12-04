import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';

@Component({ standalone: true, template: '' })
class AccountRouteStub {}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([{ path: 'accounts/:id', component: AccountRouteStub }])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.welcome-row')).toBeTruthy();
    expect(compiled.querySelector('.primary-nav')).toBeTruthy();
  });

  it('keeps the Accounts tab active for every account route', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/accounts/202');
    fixture.detectChanges();

    const accountsLink = fixture.nativeElement.querySelector(
      '.primary-nav a:nth-child(2)',
    ) as HTMLAnchorElement;
    expect(accountsLink.classList.contains('active')).toBe(true);
    expect(accountsLink.getAttribute('aria-current')).toBe('page');
  });

  it('shows demo feedback for a navigation action without a page yet', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const brokersLink = fixture.nativeElement.querySelector(
      '.primary-nav a:nth-child(3)',
    ) as HTMLAnchorElement;
    brokersLink.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.toast-copy span')?.textContent.trim()).toBe(
      'Brokers selected (demo).',
    );
  });
});
