import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  CityOption,
  CountryOption,
  emptyProfile,
  JobseekerProfile,
  ProfileService,
} from '../../../../core/profile/profile.service';
import { messageOf } from '../profile-message';

@Component({
  selector: 'app-profile-basic',
  templateUrl: './profile-basic.component.html',
  styleUrl: '../candidate-profile.component.scss',
})
export class ProfileBasicComponent implements OnInit {
  readonly genders = ['male', 'female', 'other'];
  readonly preferredJobTypeOptions = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];

  profile: JobseekerProfile = emptyProfile();
  headlineRoles: CityOption[] = [];
  headlineChoice = '';
  otherHeadline = '';
  addingHeadline = false;
  uploadingPhoto = false;
  profilePhotoUrl = '';
  cities: CityOption[] = [];
  cityOptions: CityOption[] = [];
  countries: CountryOption[] = [];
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
    this.loadCities();
    this.loadCountries();
    this.loadHeadlineRoles();
  }

  save(): void {
    const name = this.profile.name.trim();
    const email = this.profile.email.trim();
    let countryCode = this.profile.countryCode.trim();
    const phone = this.profile.phone.trim();
    if (!countryCode.startsWith('+')) {
      countryCode = countryCode ? `+${countryCode}` : '+91';
    }
    this.profile.countryCode = countryCode;
    if (!name || !email) {
      this.infoError = 'Name and email are required.';
      return;
    }
    if (!/^\+\d{1,4}$/.test(countryCode) || !/^\d{6,15}$/.test(phone)) {
      this.infoError = 'Enter a country code like +91 and a phone number of 6 to 15 digits.';
      return;
    }
    if (this.headlineChoice === '__other__') {
      const customHeadline = this.otherHeadline.trim();
      if (!customHeadline) {
        this.infoError = 'Enter a job role for Other, then press Enter.';
        return;
      }
      this.profile.headline = customHeadline;
    }
    if (this.profile.expectedSalary.trim() && Number.isNaN(Number(this.profile.expectedSalary))) {
      this.infoError = 'Expected salary must be a number.';
      return;
    }

    this.infoSaving = true;
    this.infoError = '';
    this.infoMessage = '';
    this.profileService.update(this.profile, 'basic').subscribe({
      next: (saved) => {
        this.applyProfile(saved);
        this.infoSaving = false;
        this.infoMessage = 'Saved.';
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.infoSaving = false;
        this.infoError = messageOf(err, 'Could not save basic information');
        this.cdr.markForCheck();
      },
    });
  }

  onHeadlinePicked(value: string): void {
    this.headlineChoice = value;
    if (value === '__other__') {
      return;
    }
    this.otherHeadline = '';
    this.profile.headline = value;
  }

  addOtherHeadline(): void {
    const name = this.otherHeadline.trim();
    if (!name || name.toLowerCase() === 'other') {
      this.infoError = 'Enter a job role name.';
      return;
    }
    const approved = this.headlineRoles.find((role) => role.name.toLowerCase() === name.toLowerCase());
    if (approved) {
      this.headlineChoice = approved.name;
      this.profile.headline = approved.name;
      this.otherHeadline = '';
      this.infoError = '';
      return;
    }
    this.addingHeadline = true;
    this.infoError = '';
    this.infoMessage = '';
    this.profileService.createOtherHeadline(name).subscribe({
      next: (role) => {
        this.addingHeadline = false;
        this.profile.headline = role.name;
        if (role.status === 'approved') {
          this.headlineChoice = role.name;
          this.otherHeadline = '';
          if (!this.headlineRoles.some((item) => item.name.toLowerCase() === role.name.toLowerCase())) {
            this.headlineRoles = [...this.headlineRoles, { id: role.id, name: role.name }].sort((a, b) =>
              a.name.localeCompare(b.name)
            );
          }
          this.infoMessage = 'Headline set.';
        } else {
          this.headlineChoice = '__other__';
          this.otherHeadline = role.name;
          this.infoMessage = 'Job role added with status pending. It will show in the list after approval.';
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.addingHeadline = false;
        this.infoError = messageOf(err, 'Could not add job role');
        this.cdr.markForCheck();
      },
    });
  }

  toggleJobType(jobType: string, checked: boolean): void {
    const current = this.profile.preferredJobTypes.filter((item) => item !== jobType);
    this.profile.preferredJobTypes = checked ? [...current, jobType] : current;
  }

  countryKnown(code: string): boolean {
    return this.countries.some((country) => country.phoneCode === code);
  }

  removeProfilePhoto(): void {
    this.profile.profileId = '';
    this.profilePhotoUrl = '';
    this.infoError = '';
  }

  onProfilePhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    this.infoError = '';
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      input.value = '';
      this.infoError = 'Upload an image for the profile photo.';
      return;
    }
    this.uploadingPhoto = true;
    this.profileService.uploadProfilePhoto(file).subscribe({
      next: (photo) => {
        this.profile.profileId = photo.id;
        this.profilePhotoUrl = photo.url;
        this.uploadingPhoto = false;
        input.value = '';
        if (!photo.url) {
          this.loadProfilePhoto(photo.id);
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.uploadingPhoto = false;
        input.value = '';
        this.infoError = messageOf(err, 'Could not upload profile photo');
        this.cdr.markForCheck();
      },
    });
  }

  private applyProfile(profile: JobseekerProfile): void {
    this.profile = profile;
    this.profile.preferredLocationIds = Array.isArray(profile.preferredLocationIds) ? profile.preferredLocationIds : [];
    this.profile.preferredJobTypes = profile.preferredJobTypes.filter((jobType) => jobType !== 'Other');
    this.refreshCityOptions();
    this.syncHeadlineChoice();
    this.loadProfilePhoto(profile.profileId);
  }

  private syncHeadlineChoice(): void {
    const headline = (this.profile.headline || '').trim();
    if (!headline) {
      if (this.headlineChoice !== '__other__') {
        this.headlineChoice = '';
        this.otherHeadline = '';
      }
      return;
    }
    const match = this.headlineRoles.find((role) => role.name.toLowerCase() === headline.toLowerCase());
    if (match) {
      this.headlineChoice = match.name;
      this.profile.headline = match.name;
      this.otherHeadline = '';
      return;
    }
    this.headlineChoice = '__other__';
    this.otherHeadline = headline;
  }

  private refreshCityOptions(): void {
    const options = [...this.cities];
    const ids = [this.profile.currentLocationId, ...this.profile.preferredLocationIds].filter(Boolean);
    ids.forEach((id) => {
      if (!options.some((city) => city.id === id)) {
        options.push({ id, name: 'Saved location' });
      }
    });
    this.cityOptions = options;
  }

  private loadProfilePhoto(profileId: string): void {
    const id = String(profileId || '').trim();
    if (!id) {
      this.profilePhotoUrl = '';
      return;
    }
    if (/^https?:\/\//i.test(id)) {
      this.profilePhotoUrl = id;
      return;
    }
    this.profileService.profilePhotoUrl(id).subscribe({
      next: (url) => {
        this.profilePhotoUrl = url;
        this.cdr.markForCheck();
      },
      error: () => {
        this.profilePhotoUrl = '';
        this.cdr.markForCheck();
      },
    });
  }

  private loadHeadlineRoles(): void {
    this.profileService.listHeadlineRoles().subscribe({
      next: (roles) => {
        this.headlineRoles = roles;
        this.syncHeadlineChoice();
        this.cdr.markForCheck();
      },
      error: () => {
        this.headlineRoles = [];
        this.syncHeadlineChoice();
        this.cdr.markForCheck();
      },
    });
  }

  private loadCountries(): void {
    this.profileService.listCountries().subscribe({
      next: (countries) => {
        this.countries = countries;
        this.cdr.markForCheck();
      },
      error: () => {
        this.countries = [];
        this.cdr.markForCheck();
      },
    });
  }

  private loadCities(): void {
    this.profileService.listCities().subscribe({
      next: (cities) => {
        this.cities = cities;
        this.refreshCityOptions();
        this.cdr.markForCheck();
      },
      error: () => {
        this.cities = [];
        this.refreshCityOptions();
        this.cdr.markForCheck();
      },
    });
  }

  private loadProfile(): void {
    this.infoLoading = true;
    this.infoError = '';
    this.profileService.getMine().subscribe({
      next: (profile) => {
        this.applyProfile(profile);
        this.infoLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.infoLoading = false;
        this.infoError = messageOf(err, 'Could not load profile');
        this.cdr.markForCheck();
      },
    });
  }
}
