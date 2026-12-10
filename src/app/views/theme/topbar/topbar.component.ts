import { Component, OnInit, Output, EventEmitter, Inject, HostListener } from '@angular/core';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationStart,
  RouteConfigLoadEnd,
  RouteConfigLoadStart,
  Router
} from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { AuthService } from '../../../core/auth/_services/auth.service';
import { environment } from '../../../../environments/environment';
import { LoadingBarService } from '@ngx-loading-bar/core';
import { MatDialog } from '@angular/material/dialog';
import { LoginDialogComponent } from '../../partials/auth/login-dialog/login-dialog.component';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent implements OnInit {
  element: any;
  configData: any;
  openMobileMenu = false;
  isLoggedIn = false;
  isScrolled = false;
  isHomeRoute = true;
  mobileDrawerOpen = false;

  @Output() settingsButtonClicked = new EventEmitter();
  @Output() mobileMenuButtonClicked = new EventEmitter();

  constructor(
    @Inject(DOCUMENT) private document: any,
    private router: Router,
    public loader: LoadingBarService,
    private authService: AuthService,
    private dialog: MatDialog
  ) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.loader.start();
      }
      if (event instanceof RouteConfigLoadStart) {
        this.loader.increment(35);
      }
      if (event instanceof RouteConfigLoadEnd) {
        this.loader.increment(75);
      }
      if (event instanceof NavigationEnd || event instanceof NavigationCancel) {
        this.loader.complete();
        this.updateHomeRouteState();
      }
    });
  }

  ngOnInit(): void {
    this.openMobileMenu = false;
    this.element = document.documentElement;
    this.isLoggedIn = !!localStorage.getItem(environment.accessTokenKey);
    this.isScrolled = window.scrollY > 10;
    this.updateHomeRouteState();
  }

  openLoginDialog(mode: 'login' | 'register' = 'login', role: 'candidate' | 'employer' = 'candidate'): void {
    const dialogRef = this.dialog.open(LoginDialogComponent, {
      width: '480px',
      maxWidth: '95vw',
      autoFocus: false,
      panelClass: 'portal-auth-dialog',
      data: { mode, role }
    });

    dialogRef.afterClosed().subscribe((loggedIn) => {
      if (loggedIn) {
        this.isLoggedIn = !!localStorage.getItem(environment.accessTokenKey);
      }
    });
  }

  private updateHomeRouteState(): void {
    const url = this.router.url || '/';
    this.isHomeRoute = url === '/' || url.startsWith('/?') || url.startsWith('/#');
    this.isLoggedIn = !!localStorage.getItem(environment.accessTokenKey);
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.isScrolled = window.scrollY > 10;
  }

  toggleMobileDrawer(): void {
    this.mobileDrawerOpen = !this.mobileDrawerOpen;
  }

  closeMobileDrawer(): void {
    this.mobileDrawerOpen = false;
  }

  settingsClick(): void {
    this.router.navigateByUrl('/');
  }

  toggleRightSidebar(): void {
    document.body.classList.add('right-bar-enabled');
  }

  toggleMobileMenu(event: any): void {
    event.preventDefault();
    this.mobileMenuButtonClicked.emit();
  }

  fullscreen(): void {
    document.body.classList.toggle('fullscreen-enable');
    if (
      !document.fullscreenElement &&
      !(this.element as any).mozFullScreenElement &&
      !(this.element as any).webkitFullscreenElement
    ) {
      if (this.element.requestFullscreen) {
        this.element.requestFullscreen();
      } else if (this.element.mozRequestFullScreen) {
        this.element.mozRequestFullScreen();
      } else if (this.element.webkitRequestFullscreen) {
        this.element.webkitRequestFullscreen();
      } else if (this.element.msRequestFullscreen) {
        this.element.msRequestFullscreen();
      }
    } else {
      if (this.document.exitFullscreen) {
        this.document.exitFullscreen();
      } else if (this.document.mozCancelFullScreen) {
        this.document.mozCancelFullScreen();
      } else if (this.document.webkitExitFullscreen) {
        this.document.webkitExitFullscreen();
      } else if (this.document.msExitFullscreen) {
        this.document.msExitFullscreen();
      }
    }
  }
}
