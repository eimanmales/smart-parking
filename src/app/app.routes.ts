import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },

  // Públicas
  { path: 'inicio', loadComponent: () => import('./inicio/inicio.page').then((m) => m.InicioPage) },
  { path: 'acceso', loadComponent: () => import('./acceso/acceso.page').then((m) => m.AccesoPage) },

  // Protegidas
  { path: 'mapa', canActivate: [authGuard], loadComponent: () => import('./mapa/mapa.page').then((m) => m.MapaPage) },
  {
    path: 'detalle/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./detalle/detalle.page').then((m) => m.DetallePage),
  },
  {
    path: 'navegacion/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./navegacion/navegacion.page').then((m) => m.NavegacionPage),
  },
  {
    path: 'confirmacion/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./confirmacion/confirmacion.page').then((m) => m.ConfirmacionPage),
  },
  {
    path: 'historial',
    canActivate: [authGuard],
    loadComponent: () => import('./historial/historial.page').then((m) => m.HistorialPage),
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () => import('./perfil/perfil.page').then((m) => m.PerfilPage),
  },
  {
    path: 'acceso',
    loadComponent: () => import('./acceso/acceso.page').then((m) => m.AccesoPage),
  },
  {
    path: 'vehiculos',
    loadComponent: () => import('./vehiculos/vehiculos.page').then((m) => m.VehiculosPage),
  },
  { path: 'vehiculos', canActivate: [authGuard], loadComponent: () => import('./vehiculos/vehiculos.page').then(m => m.VehiculosPage) },
];
