import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { CandidateProfileComponent } from './candidate-profile.component';

const routes: Routes = [
  {
    path: '',
    component: CandidateProfileComponent
  }
];

@NgModule({
  declarations: [
    CandidateProfileComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ]
})
export class CandidateProfileModule { }
