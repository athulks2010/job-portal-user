import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { CommonModule, AsyncPipe } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

// Bootstrap & UI
import { NgbModule, NgbNavModule, NgbAccordionModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { ToastrModule } from 'ngx-toastr';
import { NgxDropzoneModule } from 'ngx-dropzone';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { ConnectionServiceModule } from 'ng-connection-service';
import { TranslateModule } from '@ngx-translate/core';
import { NgxPermissionsModule } from 'ngx-permissions';

// Material
import { MatDialogModule, MAT_DIALOG_DEFAULT_OPTIONS } from '@angular/material/dialog';

// Service Worker
import { ServiceWorkerModule } from '@angular/service-worker';
import { environment } from '../environments/environment';

// NGRX State Management
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { metaReducers, reducers } from './core/reducers';

// Application Modules & Shell
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';
import { ThemeModule } from './views/theme/theme.module';
import { PartialsModule } from './views/partials/partials.module';
import { AuthModule } from './views/pages/auth/auth.module';

// Services & Guards
import { AuthService, ModuleGuard } from './core/auth';
import { InterceptService, PwaService, HttpUtilsService } from './core/_base/crud';
import {
  LayoutConfigService,
  MenuConfigService,
  PageConfigService,
  SplashScreenService,
  SubheaderService
} from './core/_base/layout';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    AppRoutingModule,
    CoreModule,
    ThemeModule,
    PartialsModule,
    AuthModule.forRoot(),
    NgbModule,
    NgbAccordionModule,
    NgbNavModule,
    NgbTooltipModule,
    CarouselModule,
    PdfViewerModule,
    NgxDropzoneModule,
    MatDialogModule,
    ConnectionServiceModule,
    NgxPermissionsModule.forRoot(),
    StoreModule.forRoot(reducers, { metaReducers }),
    EffectsModule.forRoot([]),
    StoreRouterConnectingModule.forRoot({ stateKey: 'router' }),
    StoreDevtoolsModule.instrument(),
    ToastrModule.forRoot({
      maxOpened: 4,
      newestOnTop: true,
      preventDuplicates: true,
      positionClass: 'toast-top-right',
      progressBar: true,
      closeButton: true,
      timeOut: 4000,
      extendedTimeOut: 1500,
      easeTime: 300
    }),
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: environment.production,
      registrationStrategy: 'registerWhenStable:30000'
    }),
    TranslateModule.forRoot()
  ],
  providers: [
    {
      provide: MAT_DIALOG_DEFAULT_OPTIONS,
      useValue: {
        hasBackdrop: true,
        panelClass: 'app-mat-dialog-container__wrapper',
        height: 'auto'
      }
    },
    InterceptService,
    ModuleGuard,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: InterceptService,
      multi: true
    },
    PwaService,
    HttpUtilsService,
    AuthService,
    SplashScreenService,
    MenuConfigService,
    PageConfigService,
    SubheaderService,
    AsyncPipe
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

