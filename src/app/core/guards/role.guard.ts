import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const roleGuard: CanActivateFn = (_route, state) => {
  const role = localStorage.getItem('mockRole') || 'underwriter';
  if (role === 'underwriter' || role === 'viewer') return true;
  return inject(Router).createUrlTree(['/dashboard'], { queryParams: { blocked: 'true' } });
};
