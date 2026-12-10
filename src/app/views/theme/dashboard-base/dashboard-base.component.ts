import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'app-dashboard-base',
  templateUrl: './dashboard-base.component.html',
  styleUrls: ['./dashboard-base.component.scss']
})
export class DashboardBaseComponent {
  sidebarCollapsed = false;
  mobileSidebarOpen = false;

  onToggleSidebar(): void {
    if (typeof window !== 'undefined' && window.innerWidth <= 991) {
      this.mobileSidebarOpen = !this.mobileSidebarOpen;
    } else {
      this.sidebarCollapsed = !this.sidebarCollapsed;
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (typeof window !== 'undefined' && window.innerWidth > 991) {
      this.mobileSidebarOpen = false;
    }
  }
}
