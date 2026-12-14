import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { EmployerDashboardComponent } from './employer-dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: EmployerDashboardComponent
  }
];

@NgModule({
  declarations: [EmployerDashboardComponent],
  imports: [CommonModule, FormsModule, RouterModule.forChild(routes)]
})
export class EmployerDashboardModule {}
