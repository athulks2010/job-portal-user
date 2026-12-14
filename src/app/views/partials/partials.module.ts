import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
//import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
// import { ClickOutsideModule } from 'ng-click-outside';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { NgxDropzoneModule } from 'ngx-dropzone';
import { NgSelectModule } from '@ng-select/ng-select';
//import { Ng2SearchPipeModule } from 'ng2-search-filter';
//import { ImageCropperModule } from 'ngx-image-cropper';
import { ImageCropperComponent } from 'ngx-image-cropper';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import { NgxPermissionsModule } from 'ngx-permissions';

import {
  NgbDropdownModule,
  NgbTooltipModule,
  NgbNavModule,
  NgbPaginationModule,
  NgbCarouselModule,
  NgbProgressbarModule,
  NgbDatepickerModule,
  NgbDateParserFormatter
} from "@ng-bootstrap/ng-bootstrap";

// google maps
import { GoogleMapsModule } from '@angular/google-maps';

// Material
import { MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { ErrorPageComponent } from './general/error-page/error-page.component';
import { SplashScreenComponent } from './general/splash-screen/splash-screen.component';
import { NoInternetComponent } from './general/no-internet/no-internet.component';
import { ActionNotificationComponent } from './crud/action-notification/action-notification.component';
import { AlertComponent } from './crud/alert/alert.component';
import { ConfirmationEntityComponent } from './crud/confirmation-entity/confirmation-entity.component';
import { FormPopupComponent } from './crud/form-popup/form-popup.component';
import { SubheaderComponent } from './layout/subheader/subheader.component';
import { ProfileComponent } from './layout/profile/profile.component';
import { NotificationsComponent } from './layout/notifications/notifications.component';
import { DropzoneUploadComponent } from './crud/dropzone-upload/dropzone-upload.component';
import { LocationPickerComponent } from './crud/location-picker/location-picker.component';
import { CardLoadingComponent } from './general/card-loading/card-loading.component';
import { PhotoEditorComponent } from './crud/photo-editor/photo-editor.component';
// Table components
import { PageCounterComponent } from './layout/table-components/page-counter/page-counter.component';
import { FilterByPreviewComponent } from './layout/table-components/filterby-preview/filterby-preview.component';
import { FilterBySelectorComponent } from './layout/table-components/filterby-selector/filterby-selector.component';
import { PageSizeSelectorComponent } from './layout/table-components/pagesize-selector/pagesize-selector.component';
import { PaginatorComponent } from './layout/table-components/paginator/paginator.component';
import { CustomPaginationModule } from './layout/table-components/pagination/pagination.module';


// const config: DropzoneConfigInterface = {
//   // Change this to your upload POST address:
//   url: "http://13.127.255.159:6000/fileUpload",
//   maxFilesize: 1,
//   // acceptedFiles: 'image/*',
//   createImageThumbnails: true
// };

// Environment Variables
import { environment } from '../../../environments/environment';
import { RemarkEditorComponent } from './crud/remark-editor/remark-editor.component';


import { LanguagesComponent } from './layout/languages/languages.component';
import { ToolsComponent } from './layout/tools/tools.component';
import { HelpCenterComponent } from './layout/help-center/help-center.component';
import { SearchPanelComponent } from './layout/table-components/search-panel/search-panel.component';
import { SettingsComponent } from './layout/settings/settings.component';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { CustomLoaderService } from 'src/app/core/_base/layout/services/custom-loader.service';
import { DocumentEditorComponent } from './crud/document-editor/document-editor.component';
import { LocationAutocompleteComponent } from './crud/location-autocomplete/location-autocomplete.component';
import { LoginDialogComponent } from '../pages/auth/dialog-view/login-dialog/login-dialog.component';
import { JobSeekerLoginComponent } from '../pages/auth/dialog-view/job-seeker-login/job-seeker-login.component';
import { JobSeekerRegisterComponent } from '../pages/auth/dialog-view/job-seeker-register/job-seeker-register.component';




@NgModule({
  declarations: [
  	ErrorPageComponent,
  	SplashScreenComponent,
  	ActionNotificationComponent,
  	AlertComponent,
  	ConfirmationEntityComponent,
  	SubheaderComponent,
  	ProfileComponent,
  	NotificationsComponent,
  	DropzoneUploadComponent,
  	LocationPickerComponent,
    NoInternetComponent,
    CardLoadingComponent,
    PhotoEditorComponent,
    // Table components
    PageCounterComponent,
    FilterByPreviewComponent,
    FilterBySelectorComponent,
    PageSizeSelectorComponent,
    PaginatorComponent,
    SearchPanelComponent,
    RemarkEditorComponent,
    LanguagesComponent,
    ToolsComponent,
    HelpCenterComponent,
    SettingsComponent,
    DocumentEditorComponent,
    LocationAutocompleteComponent,
    LoginDialogComponent,
    JobSeekerLoginComponent,
    JobSeekerRegisterComponent,
    
    
  ],
  imports: [
    CommonModule,
    //PerfectScrollbarModule,
    NgbDropdownModule,
    NgbTooltipModule,
    NgbPaginationModule,
    // ClickOutsideModule,
    RouterModule,
    MatDialogModule,
    NgxDropzoneModule,
    MatTooltipModule,
    MatProgressBarModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    //Ng2SearchPipeModule,
    //ImageCropperModule,
    CKEditorModule,
    NgxPermissionsModule.forChild(),
    GoogleMapsModule,
    HttpClientModule,
    ImageCropperComponent,
    NgbDatepickerModule,
    CustomPaginationModule,
    FormPopupComponent,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useClass: CustomLoaderService // Use the custom loader
      }
    })
    // GoogleMapsModule.forRoot({
    //   apiKey: environment.googleApiKey,
    //   libraries: ['geometry', 'drawing'],
    //   language: 'en',
    // }),
  ],
  providers: [
    // {
    //   provide: DROPZONE_CONFIG,
    //   useValue: config,
    // }
  ],
  exports: [
    SplashScreenComponent,
    NoInternetComponent,
    AlertComponent,
    SubheaderComponent,
    ProfileComponent,
    NotificationsComponent,
    ConfirmationEntityComponent,
    FormPopupComponent,
    DropzoneUploadComponent,
    //Ng2SearchPipeModule,
    CardLoadingComponent,
    PhotoEditorComponent,
    // Table components
    PageCounterComponent,
    FilterByPreviewComponent,
    FilterBySelectorComponent,
    PageSizeSelectorComponent,
    PaginatorComponent,
    SearchPanelComponent,
    RemarkEditorComponent,
    LanguagesComponent,
    ToolsComponent,
    HelpCenterComponent,
    SettingsComponent,
    DocumentEditorComponent,
    LocationAutocompleteComponent,
    LoginDialogComponent,
    JobSeekerLoginComponent,
    JobSeekerRegisterComponent,
    CustomPaginationModule
  ],
  // entryComponents: [
  //   ConfirmationEntityComponent,
  //   DropzoneUploadComponent,
  //   
  //
  //   LocationPickerComponent,
  //   PhotoEditorComponent,
  //   RemarkEditorComponent
  // ],
})
export class PartialsModule {}


