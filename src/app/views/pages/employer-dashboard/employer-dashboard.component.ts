import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { select, Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { currentUser } from '../../../core/auth';
import { AppState } from '../../../core/reducers';
import { environment } from '../../../../environments/environment';

export interface DashboardMenuItem {
  key: string;
  label: string;
  icon: string;
  danger?: boolean;
}

export interface DashboardStatCard {
  value: number;
  label: string;
  icon: string;
  variant: 'blue' | 'red' | 'yellow' | 'green';
}

export interface DashboardNotification {
  name: string;
  role: string;
  variant: 'primary' | 'success';
}

export interface RecentApplicant {
  id: number;
  initials: string;
  name: string;
  designation: string;
  location: string;
  rate: string;
  tags: string[];
  badgeVariant: 'primary' | 'dark' | 'success' | 'warning';
  status?: 'approved' | 'rejected';
}

@Component({
  selector: 'app-employer-dashboard',
  templateUrl: './employer-dashboard.component.html',
  styleUrls: ['./employer-dashboard.component.scss']
})
export class EmployerDashboardComponent implements OnInit, OnDestroy {
  companyName = 'Employer';
  private userSub?: Subscription;
  activeSection = 'dashboard';
  mobileSidebarOpen = false;
  chartRange = '6m';

  readonly menuItems: DashboardMenuItem[] = [
    { key: 'dashboard', label: 'Dashboard', icon: 'la la-home' },
    { key: 'company-profile', label: 'Company Profile', icon: 'la la-user-tie' },
    { key: 'post-job', label: 'Post A New Job', icon: 'la la-paper-plane' },
    { key: 'manage-jobs', label: 'Manage Jobs', icon: 'la la-briefcase' },
    { key: 'applicants', label: 'All Applicants', icon: 'la la-file-invoice' },
    { key: 'shortlisted', label: 'Shortlisted Resumes', icon: 'la la-bookmark' },
    { key: 'packages', label: 'Packages', icon: 'la la-box' },
    { key: 'messages', label: 'Messages', icon: 'la la-comment' },
    { key: 'alerts', label: 'Resume Alerts', icon: 'la la-bell' },
    { key: 'change-password', label: 'Change Password', icon: 'la la-lock' },
    { key: 'view-profile', label: 'View Profile', icon: 'la la-user' },
    { key: 'logout', label: 'Logout', icon: 'la la-sign-out' },
    { key: 'delete-profile', label: 'Delete Profile', icon: 'la la-trash', danger: true }
  ];

  readonly stats: DashboardStatCard[] = [
    { value: 22, label: 'Posted Jobs', icon: 'la la-briefcase', variant: 'blue' },
    { value: 9382, label: 'Application', icon: 'la la-file-invoice', variant: 'red' },
    { value: 74, label: 'Messages', icon: 'la la-comment', variant: 'yellow' },
    { value: 32, label: 'Shortlist', icon: 'la la-bookmark', variant: 'green' }
  ];

  readonly notifications: DashboardNotification[] = [
    { name: 'Wade Warren', role: 'Web Developer', variant: 'primary' },
    { name: 'Henry Wilson', role: 'Senior Product Designer', variant: 'primary' },
    { name: 'Raul Costa', role: 'Product Manager, Risk', variant: 'success' },
    { name: 'Jack Milk', role: 'Technical Architect', variant: 'primary' },
    { name: 'Michel Arian', role: 'Software Engineer', variant: 'success' },
    { name: 'Ali Tufan', role: 'UI Designer', variant: 'primary' }
  ];

  recentApplicants: RecentApplicant[] = [
    {
      id: 1,
      initials: 'DR',
      name: 'Darlene Robertson',
      designation: 'UI Designer',
      location: 'Kochi, Kerala',
      rate: '₹800 / hour',
      tags: ['App', 'Design', 'Digital'],
      badgeVariant: 'primary'
    },
    {
      id: 2,
      initials: 'WW',
      name: 'Wade Warren',
      designation: 'Frontend Developer',
      location: 'Trivandrum, Kerala',
      rate: '₹950 / hour',
      tags: ['React', 'Angular', 'UI'],
      badgeVariant: 'dark'
    },
    {
      id: 3,
      initials: 'LA',
      name: 'Leslie Alexander',
      designation: 'Product Manager',
      location: 'Kozhikode, Kerala',
      rate: '₹1,100 / hour',
      tags: ['Product', 'Agile', 'Strategy'],
      badgeVariant: 'success'
    },
    {
      id: 4,
      initials: 'FM',
      name: 'Floyd Miles',
      designation: 'Android Engineer',
      location: 'Thrissur, Kerala',
      rate: '₹900 / hour',
      tags: ['Android', 'Kotlin', 'App'],
      badgeVariant: 'warning'
    }
  ];

  readonly chartMonths = ['January', 'February', 'March', 'April', 'May', 'June'];
  readonly chartValues6m = [196, 132, 215, 362, 210, 252];
  readonly chartValues12m = [165, 220, 290, 340, 275, 380];

  constructor(private router: Router, private store: Store<AppState>) {}

  ngOnInit(): void {
    this.resolveCompanyNameFromSession();
    this.userSub = this.store.pipe(select(currentUser)).subscribe((user: any) => {
      if (user) {
        const resolvedName =
          user?.companyName ||
          user?.company?.companyName ||
          user?.name ||
          user?.fullName ||
          user?.email?.split('@')[0];
        if (resolvedName) {
          this.companyName = resolvedName;
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.userSub?.unsubscribe();
  }

  private resolveCompanyNameFromSession(): void {
    const rawUser = localStorage.getItem(environment.userSession);
    if (rawUser) {
      try {
        const parsed = JSON.parse(rawUser);
        const resolvedName =
          parsed?.companyName ||
          parsed?.company?.companyName ||
          parsed?.name ||
          parsed?.fullName ||
          parsed?.email?.split('@')[0];
        if (resolvedName) {
          this.companyName = resolvedName;
        }
      } catch {
        // Fallback to default company name
      }
    }
  }

  get activeChartValues(): number[] {
    return this.chartRange === '12m' ? this.chartValues12m : this.chartValues6m;
  }

  get chartPoints(): { x: number; y: number; value: number; month: string }[] {
    const values = this.activeChartValues;
    const minVal = 100;
    const maxVal = 400;
    const leftPad = 48;
    const rightPad = 24;
    const topPad = 18;
    const bottomPad = 28;
    const width = 620 - leftPad - rightPad;
    const height = 250 - topPad - bottomPad;

    return values.map((val, idx) => {
      const x = leftPad + (idx / (values.length - 1)) * width;
      const y = topPad + ((maxVal - val) / (maxVal - minVal)) * height;
      return { x, y, value: val, month: this.chartMonths[idx] };
    });
  }

  get chartPath(): string {
    const pts = this.chartPoints;
    if (pts.length === 0) {
      return '';
    }
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }

  selectMenuItem(key: string): void {
    this.mobileSidebarOpen = false;
    if (key === 'logout') {
      localStorage.removeItem(environment.accessTokenKey);
      localStorage.removeItem(environment.refreshTokenKey);
      localStorage.removeItem(environment.userSession);
      this.router.navigateByUrl('/');
      return;
    }
    this.activeSection = key;
  }

  toggleMobileSidebar(): void {
    this.mobileSidebarOpen = !this.mobileSidebarOpen;
  }

  approveApplicant(applicant: RecentApplicant): void {
    applicant.status = 'approved';
  }

  rejectApplicant(applicant: RecentApplicant): void {
    applicant.status = 'rejected';
  }

  deleteApplicant(id: number): void {
    this.recentApplicants = this.recentApplicants.filter((a) => a.id !== id);
  }
}
