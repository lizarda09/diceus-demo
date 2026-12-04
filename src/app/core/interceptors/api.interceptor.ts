import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const authorized = req.clone({ setHeaders: { Authorization: 'Bearer mock-underwriter-token' } });
  return next(authorized).pipe(
    catchError((error: HttpErrorResponse) => {
      const statusText = error.statusText || $localize`Unknown error`;
      toast.show(
        error.status === 0
          ? $localize`The mock API is unavailable.`
          : $localize`Request failed: ${statusText}`,
        'error',
      );
      return throwError(() => error);
    }),
  );
};
