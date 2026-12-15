import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AuthDialogService } from '../../../core/auth';
import { ProfileSection } from '../../../core/profile/profile.service';
import { environment } from 'src/environments/environment';

type ProfileMenu = ProfileSection | 'resume';

@Component({
  selector: 'app-candidate-profile',
  templateUrl: './candidate-profile.component.html',
  styleUrl: './candidate-profile.component.scss',
})
export class CandidateProfileComponent implements OnInit {
  loggedIn = false;
  isJobSeeker = false;
  section: ProfileMenu = 'basic';

  constructor(
    private authDialog: AuthDialogService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.readSession();
  }

  showSection(section: ProfileMenu): void {
    this.section = section;
  }

  openLogin(): void {
    this.authDialog.open('login').afterClosed().subscribe((loggedIn) => {
      if (!loggedIn) {
        return;
      }
      this.readSession();
      this.cdr.markForCheck();
    });
  }

  private readSession(): void {
    this.loggedIn = !!localStorage.getItem(environment.accessTokenKey);
    let userType = '';
    const raw = localStorage.getItem(environment.userSession);
    if (raw) {
      try {
        userType = JSON.parse(raw)?.userType || '';
      } catch {
        userType = '';
      }
    }
    this.isJobSeeker = this.loggedIn && userType === 'job-seeker';
  }
}
