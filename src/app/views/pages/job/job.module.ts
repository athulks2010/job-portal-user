import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { JobComponent } from './job.component';
import { JobDetailViewComponent } from './job-detail-view/job-detail-view.component';

const routes: Routes = [
  {
    path: '',
    component: JobComponent
  },
  {
    path: 'detail/:id',
    component: JobDetailViewComponent
  },
  {
    path: 'detail',
    component: JobDetailViewComponent
  }
];

@NgModule({
  declarations: [
    JobComponent,
    JobDetailViewComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ]
})
export class JobModule { }
