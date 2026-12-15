import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { PartialsModule } from '../../../partials/partials.module';
import { CompanyProfileComponent } from './company-profile.component';

const routes: Routes = [
  {
    path: '',
    component: CompanyProfileComponent
  }
];

@NgModule({
  declarations: [CompanyProfileComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PartialsModule,
    RouterModule.forChild(routes)
  ]
})
export class CompanyProfileModule {}
