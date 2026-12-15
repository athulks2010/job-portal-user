import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { PartialsModule } from '../../partials/partials.module';
import { EmployerDashboardComponent } from './employer-dashboard.component';

const routes: Routes = [
  {
    path: 'dashboard',
    component: EmployerDashboardComponent
  },
  {
    path: 'profile',
    loadChildren: () =>
      import('./company-profile/company-profile.module').then((m) => m.CompanyProfileModule)
  },
  {
    path: 'jobs',
    loadChildren: () => import('./jobs/jobs.module').then((m) => m.JobsModule)
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];

@NgModule({
  declarations: [EmployerDashboardComponent],
  imports: [CommonModule, FormsModule, PartialsModule, RouterModule.forChild(routes)]
})
export class EmployerDashboardModule { }
