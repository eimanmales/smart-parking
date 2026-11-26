import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ParkingService } from '../services/parking';

export const authGuard: CanActivateFn = async (_route, state) => {
  const parking = inject(ParkingService);
  const router = inject(Router);

  if (await parking.haySesion()) return true;

  // Sin sesión: va a Acceso y recuerda a dónde quería ir
  return router.createUrlTree(['/acceso'], { queryParams: { volver: state.url } });
};
