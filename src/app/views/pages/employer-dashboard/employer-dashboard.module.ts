import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { PartialsModule } from '../../partials/partials.module';
import { EmployerDashboardComponent } from './employer-dashboard.component';
import { JobsComponent } from './jobs/jobs.component';
import { JobsListComponent } from './jobs/jobs-list/jobs-list.component';
import { JobEditViewComponent } from './jobs/job-edit-view/job-edit-view.component';
import { JobDetailsViewComponent } from './jobs/job-details-view/job-details-view.component';
import { CompanyProfileComponent } from './company-profile/company-profile.component';

const routes: Routes = [
  {
    path: 'dashboard',
    component: EmployerDashboardComponent
  },
  {
    path: 'company-profile',
    component: CompanyProfileComponent
  },
  {
    path: 'jobs',
    component: JobsComponent,
    children: [
      { path: '', redirectTo: 'listings', pathMatch: 'full' },
      { path: 'listings', component: JobsListComponent, data: { listMode: 'published' } },
      { path: 'drafts', component: JobsListComponent, data: { listMode: 'drafts' } },
      { path: 'add', component: JobEditViewComponent },
      { path: 'view/:id', component: JobDetailsViewComponent },
      { path: 'edit/:id', component: JobEditViewComponent }
    ]
  },
  { path: 'job-posting', redirectTo: 'jobs/add', pathMatch: 'full' },
  { path: 'job-posting/:id', redirectTo: 'jobs/edit/:id' },
  { path: 'manage-jobs', redirectTo: 'jobs/listings', pathMatch: 'full' },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];

@NgModule({
  declarations: [
    EmployerDashboardComponent,
    CompanyProfileComponent,
    JobsComponent,
    JobsListComponent,
    JobEditViewComponent,
    JobDetailsViewComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PartialsModule,
    RouterModule.forChild(routes)
  ]
})
export class EmployerDashboardModule {}