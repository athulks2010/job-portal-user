import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { CompanyComponent } from './company.component';

const routes: Routes = [
  {
    path: ':id',
    component: CompanyComponent
  },
  {
    path: '',
    component: CompanyComponent
  }
];

@NgModule({
  declarations: [CompanyComponent],
  imports: [CommonModule, RouterModule.forChild(routes)]
})
export class CompanyModule {}
