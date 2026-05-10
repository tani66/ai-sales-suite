import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'home', loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'discovery', loadComponent: () => import('./pages/lead-discovery/lead-discovery.component').then(m => m.LeadDiscoveryComponent) },
      { path: 'analyser', loadComponent: () => import('./pages/analyser/analyser.component').then(m => m.AnalyserComponent) },
      { path: 'pipeline', loadComponent: () => import('./pages/pipeline/pipeline.component').then(m => m.PipelineComponent) },
      { path: 'projects', loadComponent: () => import('./pages/projects/projects.component').then(m => m.ProjectsComponent) }
    ]
  },
  { path: '**', redirectTo: '' }
];
