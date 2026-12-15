import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { CandidateProfileComponent } from './candidate-profile.component';
import { ProfileBasicComponent } from './basic/profile-basic.component';
import { ProfileEducationComponent } from './education/profile-education.component';
import { ProfileSkillsComponent } from './skills/profile-skills.component';
import { ProfileExperienceComponent } from './experience/profile-experience.component';
import { ProfileResumesComponent } from './resumes/profile-resumes.component';

const routes: Routes = [
  {
    path: '',
    component: CandidateProfileComponent
  }
];

@NgModule({
  declarations: [
    CandidateProfileComponent,
    ProfileBasicComponent,
    ProfileEducationComponent,
    ProfileSkillsComponent,
    ProfileExperienceComponent,
    ProfileResumesComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule,
    RouterModule.forChild(routes)
  ]
})
export class CandidateProfileModule { }
