import { TestBed } from '@angular/core/testing';
import { Router, NavigationEnd } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { of, Subject } from 'rxjs';

import { AppComponent } from './app.component';
import { SplashScreenService } from './core/_base/layout';
import { ConnectionService } from 'ng-connection-service';
import { InterceptService, LayoutUtilsService } from './core/_base/crud';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: any;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockSplashScreenService: jasmine.SpyObj<SplashScreenService>;
  let mockConnectionService: jasmine.SpyObj<ConnectionService>;
  let mockInterceptService: jasmine.SpyObj<InterceptService>;
  let mockCdr: jasmine.SpyObj<ChangeDetectorRef>;
  let mockSwUpdate: jasmine.SpyObj<SwUpdate>;
  let mockLayoutUtilsService: jasmine.SpyObj<LayoutUtilsService>;
  let routerEventsSubject: Subject<any>;
  let connectionSubject: Subject<any>;
  let versionUpdatesSubject: Subject<any>;

  beforeEach(async () => {
    routerEventsSubject = new Subject();
    connectionSubject = new Subject();
    versionUpdatesSubject = new Subject();

    mockRouter = jasmine.createSpyObj('Router', ['navigate'], {
      events: routerEventsSubject.asObservable(),
      url: '/test'
    });

    mockSplashScreenService = jasmine.createSpyObj('SplashScreenService', ['hide']);

    mockConnectionService = jasmine.createSpyObj('ConnectionService', ['monitor']);
    mockConnectionService.monitor.and.returnValue(connectionSubject.asObservable());

    mockInterceptService = jasmine.createSpyObj('InterceptService', ['getClientIp']);

    mockCdr = jasmine.createSpyObj('ChangeDetectorRef', ['markForCheck']);

    mockSwUpdate = jasmine.createSpyObj('SwUpdate', ['checkForUpdate', 'activateUpdate'], {
      isEnabled: true,
      versionUpdates: versionUpdatesSubject.asObservable()
    });
    mockSwUpdate.checkForUpdate.and.returnValue(Promise.resolve(true));
    mockSwUpdate.activateUpdate.and.returnValue(Promise.resolve(true));

    mockLayoutUtilsService = jasmine.createSpyObj('LayoutUtilsService', ['confirmationPopup']);
    const mockDialogRef = {
      afterClosed: () => of(true)
    };
    mockLayoutUtilsService.confirmationPopup.and.returnValue(mockDialogRef);

    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: SplashScreenService, useValue: mockSplashScreenService },
        { provide: ConnectionService, useValue: mockConnectionService },
        { provide: InterceptService, useValue: mockInterceptService },
        { provide: ChangeDetectorRef, useValue: mockCdr },
        { provide: SwUpdate, useValue: mockSwUpdate },
        { provide: LayoutUtilsService, useValue: mockLayoutUtilsService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct title', () => {
    expect(component.title).toEqual('Jobsite Frontend');
  });

  it('should initialize with correct default values', () => {
    expect(component.loader).toBe(true);
    expect(component.isConnected).toBe(true);
    expect(component.unsubscribe).toEqual([]);
  });

  it('should call getClientIp on construction', () => {
    expect(mockInterceptService.getClientIp).toHaveBeenCalled();
  });

  it('should handle connection status changes', () => {
    const connectionStatus = { hasNetworkConnection: false };

    connectionSubject.next(connectionStatus);

    expect(component.isConnected).toBe(false);
    expect(component.noInternetConnection).toBe(true);
    expect(mockCdr.markForCheck).toHaveBeenCalled();
  });

  it('should handle connected status', () => {
    const connectionStatus = { hasNetworkConnection: true };

    connectionSubject.next(connectionStatus);

    expect(component.isConnected).toBe(true);
    expect(component.noInternetConnection).toBe(false);
    expect(mockCdr.markForCheck).toHaveBeenCalled();
  });

  it('should handle NavigationEnd events', () => {
    spyOn(window, 'scrollTo');
    spyOn(document.body.classList, 'add');

    component.ngOnInit();

    const navigationEndEvent = new NavigationEnd(1, '/test', '/test');
    routerEventsSubject.next(navigationEndEvent);

    expect(mockSplashScreenService.hide).toHaveBeenCalled();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);

    setTimeout(() => {
      expect(document.body.classList.add).toHaveBeenCalledWith('kt-page--loaded');
    }, 500);
  });

  it('should not scroll to top for driver-management/cug routes', () => {
    spyOn(window, 'scrollTo');
    mockRouter.url = '/driver-management/cug/test';

    component.ngOnInit();

    const navigationEndEvent = new NavigationEnd(1, '/driver-management/cug/test', '/driver-management/cug/test');
    routerEventsSubject.next(navigationEndEvent);

    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('should handle version updates when enabled', fakeAsync(() => {
    const versionReadyEvent: VersionReadyEvent = {
      type: 'VERSION_READY',
      currentVersion: { appData: { version: '1.0.0', code: '100' } },
      latestVersion: { appData: { version: '1.1.0', code: '110' } }
    } as any;

    component.ngOnInit();

    versionUpdatesSubject.next(versionReadyEvent);

    expect(mockLayoutUtilsService.confirmationPopup).toHaveBeenCalled();

    tick(2000);
    expect(mockSwUpdate.checkForUpdate).toHaveBeenCalled();
  }));

  it('should not handle version updates when disabled', () => {
    mockSwUpdate.isEnabled = false;

    component.ngOnInit();

    expect(mockSwUpdate.checkForUpdate).not.toHaveBeenCalled();
  });

  it('should unsubscribe on destroy', () => {
    const mockSubscription = jasmine.createSpyObj('Subscription', ['unsubscribe']);
    component.unsubscribe.push(mockSubscription);

    component.ngOnDestroy();

    expect(mockSubscription.unsubscribe).toHaveBeenCalled();
  });
});

// Import fakeAsync and tick for testing async operations
import { fakeAsync, tick } from '@angular/core/testing';
import { beforeEach, describe } from 'node:test';
