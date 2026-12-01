import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { roleGuard } from './core/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Ingresar | Automotora',
    loadComponent: () => import('./pages/home.component').then((module) => module.HomeComponent)
  },
  {
    path: '',
    title: 'Inicio | Automotora',
    loadComponent: () => import('./pages/home.component').then((module) => module.HomeComponent)
  },
  {
    path: 'admin/mensajeria',
    title: 'Administración de mensajería | Automotora',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] },
    loadComponent: () => import('./pages/admin-mensajeria.component').then((module) => module.AdminMensajeriaComponent)
  },
  {
    path: 'vehiculos/admin',
    title: 'Administración de vehículos | Automotora',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] },
    loadComponent: () => import('./pages/vehicles.component').then((module) => module.VehiclesComponent)
  },
  {
    path: 'vehiculos',
    title: 'Vehículos | Automotora',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/vehicles.component').then((module) => module.VehiclesComponent)
  },
  {
    path: 'ventas',
    title: 'Ventas | Automotora',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/sales.component').then((module) => module.SalesComponent)
  },
  {
    path: 'perfil',
    title: 'Perfil | Automotora',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profile.component').then((module) => module.ProfileComponent)
  },
  {
    path: 'forbidden',
    title: 'Acceso denegado | Automotora',
    loadComponent: () => import('./pages/forbidden.component').then((module) => module.ForbiddenComponent)
  },
  {   path: '**', redirectTo: '' }
];
