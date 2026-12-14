import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NgxPermissionsModule } from 'ngx-permissions';
//import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
// NgBootstrap
import { NgbDropdownModule, NgbProgressbarModule, NgbTooltipModule, } from '@ng-bootstrap/ng-bootstrap';
// Loading bar
import { LoadingBarModule } from '@ngx-loading-bar/core';
//import { ClickOutsideModule } from 'ng-click-outside';
import { SimplebarAngularModule } from 'simplebar-angular';

// Partials
import { PartialsModule } from '../partials/partials.module';

import { BaseComponent } from './base/base.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { TopbarComponent } from './topbar/topbar.component';
import { FooterComponent } from './footer/footer.component';
import { DashboardBaseComponent } from './dashboard-base/dashboard-base.component';
import { DashboardTopbarComponent } from './dashboard-topbar/dashboard-topbar.component';
import { DashboardSidebarComponent } from './dashboard-sidebar/dashboard-sidebar.component';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { CustomLoaderService } from 'src/app/core/_base/layout/services/custom-loader.service';

@NgModule({
  // tslint:disable-next-line: max-line-length
  declarations: [
    BaseComponent,
    SidebarComponent,
    TopbarComponent,
    FooterComponent,
    DashboardBaseComponent,
    DashboardTopbarComponent,
    DashboardSidebarComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    NgxPermissionsModule.forChild(),
    NgbDropdownModule,
    NgbProgressbarModule,
    LoadingBarModule,
    //ClickOutsideModule,
    //PerfectScrollbarModule,
    PartialsModule,
    SimplebarAngularModule,
    NgbTooltipModule,
    HttpClientModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useClass: CustomLoaderService // Use the custom loader
      }
    })
  ],
  exports: [
    BaseComponent,
    SidebarComponent,
    TopbarComponent,
    FooterComponent,
    DashboardBaseComponent,
    DashboardTopbarComponent,
    DashboardSidebarComponent,
  ],
})

export class ThemeModule {}
