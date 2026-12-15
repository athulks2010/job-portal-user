import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { emptyProfile, JobseekerProfile, ProfileService } from '../../../../core/profile/profile.service';
import { messageOf, prepareIdentity } from '../profile-message';

@Component({
  selector: 'app-profile-skills',
  templateUrl: './profile-skills.component.html',
  styleUrl: '../candidate-profile.component.scss',
})
export class ProfileSkillsComponent implements OnInit {
  profile: JobseekerProfile = emptyProfile();
  skillsText = '';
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

  save(): void {
    this.profile.skills = this.skillsText
      .split(/\r?\n|,/)
      .map((skill) => skill.trim())
      .filter(Boolean);
    this.infoError = prepareIdentity(this.profile);
    if (this.infoError) {
      return;
    }

    this.infoSaving = true;
    this.infoError = '';
    this.infoMessage = '';
    this.profileService.update(this.profile, 'skills').subscribe({
      next: (saved) => {
        this.profile = saved;
        this.skillsText = saved.skills.join('\n');
        this.infoSaving = false;
        this.infoMessage = 'Saved.';
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.infoSaving = false;
        this.infoError = messageOf(err, 'Could not save skills');
        this.cdr.markForCheck();
      },
    });
  }

  private loadProfile(): void {
    this.infoLoading = true;
    this.infoError = '';
    this.profileService.getMine().subscribe({
      next: (profile) => {
        this.profile = profile;
        this.skillsText = profile.skills.join('\n');
        this.infoLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.infoLoading = false;
        this.infoError = messageOf(err, 'Could not load skills');
        this.cdr.markForCheck();
      },
    });
  }
}
