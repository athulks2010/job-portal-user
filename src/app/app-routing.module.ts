// Angular
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
// Components
import { BaseComponent } from './views/theme/base/base.component';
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
        path: 'find-jobs',
        loadChildren: () =>
          import('./views/pages/find-job/find-job.module').then(m => m.FindJobModule)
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
export class AppRoutingModule {}
