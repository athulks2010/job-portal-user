import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { FindJobComponent } from './find-job.component';
import { JobDetailViewComponent } from './job-detail-view/job-detail-view.component';

const routes: Routes = [
  {
    path: '',
    component: FindJobComponent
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
    FindJobComponent,
    JobDetailViewComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ]
})
export class FindJobModule { }
