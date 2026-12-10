import { Component, OnInit, AfterViewInit, ViewEncapsulation, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
// RxJS
import { Observable, Subscription } from 'rxjs';
// Layout
import { MenuConfigService, PageConfigService } from '../../../core/_base/layout';
import { MenuConfig } from '../../../core/_config/menu.config';
import { PageConfig } from '../../../core/_config/page.config';

// User modules
import { NgxPermissionsService } from 'ngx-permissions';
import { currentUserModules, Module, currentUser, User } from '../../../core/auth';
import { select, Store } from '@ngrx/store';
import { AppState } from '../../../core/reducers';

@Component({
  selector: 'app-base',
  templateUrl: './base.component.html',
  styleUrls: ['./base.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  isCondensed = false;
  isHomeRoute = true;

  user: User;

  // Private properties
  private unsubscribe: Subscription[] = [];
  private currentUserModules$: Observable<Module[]>;

  constructor(private router: Router,
              private menuConfigService: MenuConfigService,
              private pageConfigService: PageConfigService,
              private cdr: ChangeDetectorRef,
              private store: Store<AppState>,
              private modulesService: NgxPermissionsService) {

    this.loadRolesWithModules();

    this.menuConfigService.loadConfigs(new MenuConfig().configs);
    this.pageConfigService.loadConfigs(new PageConfig().configs);

    this.updateHomeRouteState();

    router.events.forEach((event) => {
      if (event instanceof NavigationEnd) {
        document.body.classList.remove('sidebar-enable');
        this.updateHomeRouteState();
      }
    });
  }

  private updateHomeRouteState(): void {
    const url = this.router.url || '/';
    this.isHomeRoute = url === '/' || url.startsWith('/?') || url.startsWith('/#');
  }

  ngOnInit() {
    document.body.setAttribute('data-layout', 'horizontal');
    document.body.removeAttribute('data-topbar');
    document.body.removeAttribute('data-layout-size');
    document.body.classList.remove('sidebar-enable');
    document.body.classList.remove('vertical-collpsed');
    document.body.removeAttribute('data-sidebar-size');
  }

  /**
   * On destroy
   */
  ngOnDestroy(): void {
    this.unsubscribe.forEach(sb => sb.unsubscribe());
  }

  isMobile() {
    const ua = navigator.userAgent;
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|mobile|CriOS/i.test(ua);
  }

  ngAfterViewInit() {
  }

  /**
   * on settings button clicked from topbar
   */
  onSettingsButtonClicked() {
    document.body.classList.toggle('right-bar-enabled');
  }

  /**
   * On mobile toggle button clicked
   */
  onToggleMobileMenu() {
    // this.isCondensed = !this.isCondensed;
    document.body.classList.toggle('sidebar-enable');
    document.body.classList.toggle('vertical-collpsed');

    if (window.innerWidth <= 991.98 || window.screen.width <= 991.98) {
      document.body.classList.remove('vertical-collpsed');
    }
  }

  /**
   * Close mobile menu drawer
   */
  closeMobileMenu() {
    document.body.classList.remove('sidebar-enable');
  }

  /**
   * Capitalize the first letter
   */
  capitalizeFirstLetter(str) {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * NGX Permissions, init roles
   */
  loadRolesWithModules() {
    this.currentUserModules$ = this.store.pipe(select(currentUserModules));
    const subscr = this.currentUserModules$.subscribe(res => {
      if (!res || res.length === 0) {
        return;
      }
      this.modulesService.flushPermissions();
      this.modulesService.addPermission('defaultDashboard');
      res.forEach((module: Module) => {
        this.modulesService.addPermission(module.module);

        for (const key in module.operations) {
          if (module.operations.hasOwnProperty(key)) { // To avoid prototype properties
            if (module.operations[key]) {
              this.modulesService.addPermission(module.module + this.capitalizeFirstLetter(key));
            }
          }
        }
      });
    });
    this.unsubscribe.push(subscr);
  }
}
