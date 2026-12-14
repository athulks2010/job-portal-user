import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  EducationRow,
  emptyEducation,
  emptyProfile,
  JobseekerProfile,
  ProfileService,
} from '../../../../core/profile/profile.service';
import { messageOf, prepareIdentity } from '../profile-message';

@Component({
  selector: 'app-profile-education',
  templateUrl: './profile-education.component.html',
  styleUrl: '../candidate-profile.component.scss',
})
export class ProfileEducationComponent implements OnInit {
  readonly markTypes = ['Percentage', 'CGPA', 'Grade'];

  profile: JobseekerProfile = emptyProfile();
  infoLoading = false;
  infoSaving = false;
  infoError = '';
  infoMessage = '';

  constructor(
    private profileService: ProfileService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  addEducation(): void {
    this.profile.education = [...this.profile.education, emptyEducation()];
  }

  removeEducation(index: number): void {
    this.profile.education = this.profile.education.filter((_, itemIndex) => itemIndex !== index);
  }

  save(): void {
    this.infoError = prepareIdentity(this.profile);
    if (this.infoError || !this.educationIsValid()) {
      return;
    }

    this.infoSaving = true;
    this.infoError = '';
    this.infoMessage = '';
    this.profileService.update(this.profile, 'education').subscribe({
      next: (saved) => {
        this.profile = saved;
        this.infoSaving = false;
        this.infoMessage = 'Saved.';
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.infoSaving = false;
        this.infoError = messageOf(err, 'Could not save education');
        this.cdr.markForCheck();
      },
    });
  }

  private educationIsValid(): boolean {
    for (const row of this.profile.education) {
      if (this.rowIsBlank(row)) {
        continue;
      }
      if (!row.qualification.trim() || !row.institutionName.trim() || !row.startYear || !row.markValue) {
        this.infoError = 'Each education row needs qualification, institution, start year, and mark.';
        return false;
      }
      if (!row.isCurrentlyStudying && !row.endYear) {
        this.infoError = 'Add an end year, or mark the education as currently studying.';
        return false;
      }
    }
    this.profile.education = this.profile.education.filter((row) => !this.rowIsBlank(row));
    return true;
  }

  private rowIsBlank(row: EducationRow): boolean {
    return !row.qualification.trim() && !row.institutionName.trim() && !row.startYear && !row.markValue;
  }

  private loadProfile(): void {
    this.infoLoading = true;
    this.infoError = '';
    this.profileService.getMine().subscribe({
      next: (profile) => {
        this.profile = profile;
        this.infoLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.infoLoading = false;
        this.infoError = messageOf(err, 'Could not load education');
        this.cdr.markForCheck();
      },
    });
  }
}
