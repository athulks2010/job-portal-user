import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { PartialsModule } from '../../../partials/partials.module';
import { JobsComponent } from './jobs.component';
import { JobsListComponent } from './jobs-list/jobs-list.component';
import { JobEditViewComponent } from './job-edit-view/job-edit-view.component';
import { JobDetailsViewComponent } from './job-details-view/job-details-view.component';

const routes: Routes = [
  {
    path: '',
    component: JobsComponent,
    children: [
      { path: '', redirectTo: 'listings', pathMatch: 'full' },
      { path: 'listings', component: JobsListComponent, data: { listMode: 'published' } },
      { path: 'drafts', component: JobsListComponent, data: { listMode: 'drafts' } },
      { path: 'add', component: JobEditViewComponent },
      { path: 'view/:id', component: JobDetailsViewComponent },
      { path: 'edit/:id', component: JobEditViewComponent }
    ]
  }
];

@NgModule({
  declarations: [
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
export class JobsModule {}
