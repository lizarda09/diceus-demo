import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ApiService } from '../services/api.service';

export const accountResolver: ResolveFn<unknown> = (route) =>
  inject(ApiService).account(Number(route.paramMap.get('id') ?? 101));
