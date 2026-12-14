import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Logout } from '../../../core/auth';
import { AppState } from '../../../core/reducers';

export interface DashboardNavItem {
  key: string;
  label: string;
  icon: string;
  route?: string;
  danger?: boolean;
}

@Component({
  selector: 'app-dashboard-sidebar',
  templateUrl: './dashboard-sidebar.component.html',
  styleUrls: ['./dashboard-sidebar.component.scss']
})
export class DashboardSidebarComponent {
  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Output() closeMobile = new EventEmitter<void>();

  activeKey = 'dashboard';

  readonly navItems: DashboardNavItem[] = [
    { key: 'dashboard', label: 'Dashboard', icon: 'la la-th-large', route: '/employer/dashboard' },
    { key: 'home', label: 'Home', icon: 'la la-home', route: '/' },
    { key: 'company-profile', label: 'Company Profile', icon: 'la la-user-tie', route: '/employer/dashboard' },
    { key: 'post-job', label: 'Post A New Job', icon: 'la la-paper-plane', route: '/employer/dashboard' },
    { key: 'manage-jobs', label: 'Manage Jobs', icon: 'la la-briefcase', route: '/employer/dashboard' },
    { key: 'applicants', label: 'All Applicants', icon: 'la la-file-invoice', route: '/employer/dashboard' },
    { key: 'shortlisted', label: 'Shortlisted Resumes', icon: 'la la-bookmark', route: '/employer/dashboard' },
    { key: 'packages', label: 'Packages', icon: 'la la-box', route: '/employer/dashboard' },
    { key: 'messages', label: 'Messages', icon: 'la la-comment', route: '/employer/dashboard' },
    { key: 'alerts', label: 'Resume Alerts', icon: 'la la-bell', route: '/employer/dashboard' },
    { key: 'change-password', label: 'Change Password', icon: 'la la-lock', route: '/auth/change-password' },
    { key: 'view-profile', label: 'View Profile', icon: 'la la-user', route: '/employer/dashboard' },
    { key: 'logout', label: 'Logout', icon: 'la la-sign-out' },
    { key: 'delete-profile', label: 'Delete Profile', icon: 'la la-trash', danger: true }
  ];

  constructor(
    private router: Router,
    private store: Store<AppState>
  ) {}

  onItemClick(item: DashboardNavItem): void {
    this.closeMobile.emit();
    if (item.key === 'logout') {
      this.store.dispatch(new Logout());
      return;
    }
    this.activeKey = item.key;
    if (item.route) {
      this.router.navigateByUrl(item.route);
    }
  }
}
