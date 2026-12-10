import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FindJobComponent } from './find-job.component';

const routes: Routes = [
  {
    path: '',
    component: FindJobComponent
  }
];

@NgModule({
  declarations: [
    FindJobComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ]
})
export class FindJobModule { }
