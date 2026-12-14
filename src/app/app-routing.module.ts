// Angular
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
// Components
import { BaseComponent } from './views/theme/base/base.component';
import { DashboardBaseComponent } from './views/theme/dashboard-base/dashboard-base.component';
import { CompanyAuthGuard } from './core/auth';
import { ErrorPageComponent } from './views/partials/general/error-page/error-page.component';

const routes: Routes = [
  // Authentication
  {
    path: 'auth',
    loadChildren: () =>
      import('./views/pages/auth/auth.module').then(m => m.AuthModule)
  },
  // Public User-Facing Routes
  {
    path: '',
    component: BaseComponent,
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./views/pages/home/home.module').then(m => m.HomeModule)
      },
      {
        path: 'jobs',
        loadChildren: () =>
          import('./views/pages/job/job.module').then(m => m.JobModule)
      },
      {
        path: 'profile',
        loadChildren: () =>
          import('./views/pages/candidate-profile/candidate-profile.module').then(m => m.CandidateProfileModule)
      },
      {
        path: 'company',
        loadChildren: () =>
          import('./views/pages/company/company.module').then(m => m.CompanyModule)
      }
    ]
  },
  // Employer Dashboard Routes (Separate Topbar + Sidebar Shell)
  {
    path: 'employer',
    component: DashboardBaseComponent,
    canActivate: [CompanyAuthGuard],
    children: [
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./views/pages/employer-dashboard/employer-dashboard.module').then(m => m.EmployerDashboardModule)
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'error/:code',
    component: ErrorPageComponent
  },
  {
    path: '**',
    redirectTo: 'error/404',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
