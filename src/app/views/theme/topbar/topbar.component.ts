import { Component, OnInit, OnDestroy, Output, EventEmitter, Inject, HostListener, ChangeDetectorRef } from '@angular/core';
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
import { select, Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { currentUser, isLoggedIn } from '../../../core/auth';
import { AppState } from '../../../core/reducers';
import { LoginDialogComponent } from '../../pages/auth/dialog-view/login-dialog/login-dialog.component';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  element: any;
  configData: any;
  openMobileMenu = false;
  isLoggedIn = false;
  isCompany = false;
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
    private dialog: MatDialog,
    private store: Store<AppState>,
    private cdr: ChangeDetectorRef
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
    this.syncSessionState();
    this.isScrolled = window.scrollY > 10;
    this.updateHomeRouteState();

    this.subscriptions.push(
      this.store.pipe(select(isLoggedIn)).subscribe((loggedIn) => {
        this.isLoggedIn = !!loggedIn && !!localStorage.getItem(environment.accessTokenKey);
        if (!this.isLoggedIn) {
          this.isCompany = false;
        } else {
          this.syncSessionState();
        }
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      }),
      this.store.pipe(select(currentUser)).subscribe((user: any) => {
        if (user) {
          this.isCompany = user?.userType === 'company';
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  private syncSessionState(): void {
    this.isLoggedIn = !!localStorage.getItem(environment.accessTokenKey);
    const rawSession = localStorage.getItem(environment.userSession);
    if (this.isLoggedIn && rawSession) {
      try {
        this.isCompany = JSON.parse(rawSession)?.userType === 'company';
      } catch {
        this.isCompany = false;
      }
    } else {
      this.isCompany = false;
    }
  }

  openLoginDialog(mode: 'login' | 'register' = 'login'): void {
    const dialogRef = this.dialog.open(LoginDialogComponent, {
      width: '480px',
      maxWidth: '95vw',
      autoFocus: false,
      panelClass: 'portal-auth-dialog',
      data: { mode }
    });

    dialogRef.afterClosed().subscribe((loggedIn) => {
      if (loggedIn) {
        this.syncSessionState();
      }
    });
  }

  private updateHomeRouteState(): void {
    const url = this.router.url || '/';
    this.isHomeRoute = url === '/' || url.startsWith('/?') || url.startsWith('/#');
    this.syncSessionState();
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
