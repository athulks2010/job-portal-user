import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  emptyExperience,
  emptyProfile,
  ExperienceRow,
  JobseekerProfile,
  ProfileService,
} from '../../../../core/profile/profile.service';
import { messageOf, prepareIdentity } from '../profile-message';

@Component({
  selector: 'app-profile-experience',
  templateUrl: './profile-experience.component.html',
  styleUrl: '../candidate-profile.component.scss',
})
export class ProfileExperienceComponent implements OnInit {
  readonly jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance', 'Other'];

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

  addExperience(): void {
    this.profile.experience = [...this.profile.experience, emptyExperience()];
  }

  removeExperience(index: number): void {
    this.profile.experience = this.profile.experience.filter((_, itemIndex) => itemIndex !== index);
  }

  save(): void {
    this.infoError = prepareIdentity(this.profile);
    if (this.infoError || !this.experienceIsValid()) {
      return;
    }

    this.infoSaving = true;
    this.infoError = '';
    this.infoMessage = '';
    this.profileService.update(this.profile, 'experience').subscribe({
      next: (saved) => {
        this.profile = saved;
        this.infoSaving = false;
        this.infoMessage = 'Saved.';
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.infoSaving = false;
        this.infoError = messageOf(err, 'Could not save experience');
        this.cdr.markForCheck();
      },
    });
  }

  private experienceIsValid(): boolean {
    for (const row of this.profile.experience) {
      if (this.rowIsBlank(row)) {
        continue;
      }
      if (!row.companyName.trim() || !row.jobTitle.trim() || !row.employmentType || !row.startDate) {
        this.infoError = 'Each experience row needs company, job title, employment type, and start date.';
        return false;
      }
      if (!row.isCurrentlyWorking && !row.endDate) {
        this.infoError = 'Add an end date, or mark the job as current.';
        return false;
      }
    }
    this.profile.experience = this.profile.experience.filter((row) => !this.rowIsBlank(row));
    return true;
  }

  private rowIsBlank(row: ExperienceRow): boolean {
    return !row.companyName.trim() && !row.jobTitle.trim() && !row.startDate;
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
        this.infoError = messageOf(err, 'Could not load experience');
        this.cdr.markForCheck();
      },
    });
  }
}
