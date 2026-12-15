import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { LayoutUtilsService, MessageType } from '../../../../core/_base/crud';
import { ProfileService } from '../../../../core/profile';
import { CitiesService } from '../../../../core/location';
import { UploadService } from '../../../../core/upload/_services/upload.service';

export interface KycDocTypeDef {
  type: number;
  name: string;
  mandatory: boolean;
}

export interface KycDocCard extends KycDocTypeDef {
  doc: any | null;
  uploading: boolean;
}

@Component({
  selector: 'app-company-profile',
  templateUrl: './company-profile.component.html',
  styleUrls: ['./company-profile.component.scss']
})
export class CompanyProfileComponent implements OnInit, OnDestroy {
  form!: FormGroup;
  loading = false;
  submitting = false;
  uploadingLogo = false;
  isEditMode = false;
  kycLoading = false;

  kycStatus = '';
  logoId = '';
  logoPreviewUrl = '';
  cities: any[] = [];
  kycCards: KycDocCard[] = [];
  private profileSnapshot: any = null;

  readonly companySizeOptions = [
    '1-10',
    '11-50',
    '51-200',
    '201-500',
    '501-1000',
    '1000+'
  ];

  readonly companyDocTypes: KycDocTypeDef[] = [
    { type: 3001, name: 'Business Registration Certificate', mandatory: true },
    { type: 3002, name: 'Business Tax ID (GST)', mandatory: true },
    { type: 3003, name: 'Incorporation Certificate', mandatory: false },
    { type: 3004, name: 'Owner / Authorised Signatory ID', mandatory: false },
    { type: 3006, name: 'Bank Account Details', mandatory: false }
  ];

  private subscriptions: Subscription[] = [];

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private profileService: ProfileService,
    private citiesService: CitiesService,
    private uploadService: UploadService,
    private layoutService: LayoutUtilsService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.setFormEditable(false);
    this.loadCities();
    this.loadProfile();
    this.loadKycPacket();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  get cityName(): string {
    const cityId = this.form?.get('address.city')?.value;
    const match = this.cities.find((c) => String(c._id) === String(cityId));
    return match?.name || '—';
  }

  initForm(): void {
    this.form = this.fb.group({
      companyName: ['', Validators.compose([Validators.required, Validators.minLength(2)])],
      email: ['', Validators.compose([Validators.required, Validators.email])],
      website: [''],
      companySize: [''],
      description: [''],
      mobileCountryCode: ['91'],
      mobileNumber: [''],
      address: this.fb.group({
        line1: ['', Validators.required],
        line2: [''],
        city: ['', Validators.required],
        location: [''],
        zip: ['']
      }),
      contactPerson: this.fb.group({
        name: ['', Validators.required],
        email: ['', Validators.compose([Validators.required, Validators.email])],
        phoneCountryCode: ['91', Validators.required],
        phoneNumber: ['', Validators.compose([Validators.required, Validators.minLength(6)])]
      })
    });
  }

  enableEdit(): void {
    this.isEditMode = true;
    this.setFormEditable(true);
  }

  cancelEdit(): void {
    this.isEditMode = false;
    if (this.profileSnapshot) {
      this.patchProfile(this.profileSnapshot);
    }
    this.setFormEditable(false);
  }

  loadProfile(): void {
    this.loading = true;
    this.subscriptions.push(
      this.profileService.getMyProfile().subscribe({
        next: (res) => {
          this.loading = false;
          if (res?.response?.code === 200 || res?.response?.code === 202) {
            this.patchProfile(res.data || res);
          } else if (res?.companyName || res?._id) {
            this.patchProfile(res);
          } else {
            this.layoutService.showActionNotification(
              MessageType.danger,
              'Profile',
              res?.message || 'Unable to load company profile'
            );
          }
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.loading = false;
          this.layoutService.showActionNotification(
            MessageType.danger,
            'Profile',
            err?.error?.message || 'Unable to load company profile'
          );
          this.cdr.detectChanges();
        }
      })
    );
  }

  loadKycPacket(): void {
    this.kycLoading = true;
    this.subscriptions.push(
      this.profileService.getKycPacket('company').subscribe({
        next: (res) => {
          this.kycLoading = false;
          const data = res?.data || res;
          if (data?.kycStatus) {
            this.kycStatus = data.kycStatus;
          }
          const items = Array.isArray(data?.items) ? data.items : [];
          const byType = new Map<number, any>();
          items.forEach((item: any) => byType.set(Number(item.documentType), item));

          this.kycCards = this.companyDocTypes.map((def) => ({
            ...def,
            doc: byType.get(def.type) || null,
            uploading: false
          }));
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.kycLoading = false;
          this.kycCards = this.companyDocTypes.map((def) => ({
            ...def,
            doc: null,
            uploading: false
          }));
          this.layoutService.showActionNotification(
            MessageType.danger,
            'KYC',
            err?.error?.message || 'Unable to load KYC certificates'
          );
          this.cdr.detectChanges();
        }
      })
    );
  }

  onLogoSelected(event: Event): void {
    if (!this.isEditMode) {
      return;
    }
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.layoutService.showActionNotification(MessageType.danger, 'Logo', 'Please select an image file');
      input.value = '';
      return;
    }

    this.uploadingLogo = true;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folderName', 'company/logo');

    this.subscriptions.push(
      this.uploadService.uploadFile(formData).subscribe({
        next: (res) => {
          this.uploadingLogo = false;
          if (res?.response?.code === 201 || res?.response?.code === 200) {
            const uploaded = Array.isArray(res.data) ? res.data[0] : res.data;
            this.logoId = uploaded?._id || '';
            this.logoPreviewUrl = uploaded?.url || uploaded?.fileUrl || '';
            if (this.logoId && !this.logoPreviewUrl) {
              this.resolveLogoPreview(this.logoId);
            }
            this.layoutService.showActionNotification(MessageType.success, 'Logo', 'Logo uploaded');
          } else {
            this.layoutService.showActionNotification(
              MessageType.danger,
              'Logo',
              res?.message || 'Logo upload failed'
            );
          }
          input.value = '';
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.uploadingLogo = false;
          input.value = '';
          this.layoutService.showActionNotification(
            MessageType.danger,
            'Logo',
            err?.error?.message || 'Logo upload failed'
          );
          this.cdr.detectChanges();
        }
      })
    );
  }

  clearLogo(): void {
    if (!this.isEditMode) {
      return;
    }
    this.logoId = '';
    this.logoPreviewUrl = '';
  }

  onKycFileSelected(event: Event, card: KycDocCard): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) {
      return;
    }

    card.uploading = true;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folderName', 'company/kyc');

    this.subscriptions.push(
      this.uploadService.uploadFile(formData).subscribe({
        next: (res) => {
          if (res?.response?.code === 201 || res?.response?.code === 200) {
            const uploaded = Array.isArray(res.data) ? res.data[0] : res.data;
            const fileId = uploaded?._id;
            if (!fileId) {
              card.uploading = false;
              input.value = '';
              this.layoutService.showActionNotification(MessageType.danger, 'KYC', 'Upload did not return a file id');
              this.cdr.detectChanges();
              return;
            }
            this.saveKycDocument(card, fileId, input);
          } else {
            card.uploading = false;
            input.value = '';
            this.layoutService.showActionNotification(
              MessageType.danger,
              'KYC',
              res?.message || 'Certificate upload failed'
            );
            this.cdr.detectChanges();
          }
        },
        error: (err) => {
          card.uploading = false;
          input.value = '';
          this.layoutService.showActionNotification(
            MessageType.danger,
            'KYC',
            err?.error?.message || 'Certificate upload failed'
          );
          this.cdr.detectChanges();
        }
      })
    );
  }

  openCertificate(card: KycDocCard): void {
    const url = card?.doc?.frontUrl || card?.doc?.backUrl;
    if (!url) {
      this.layoutService.showActionNotification(MessageType.danger, 'KYC', 'No certificate file available');
      return;
    }
    window.open(url, '_blank');
  }

  getDocStatus(card: KycDocCard): string {
    return card?.doc?.status || card?.doc?.admin?.softCopy?.status || (card?.doc ? 'Pending' : 'Not uploaded');
  }

  submit(): void {
    if (!this.isEditMode) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.layoutService.showActionNotification(
        MessageType.danger,
        'Validation',
        'Please fill all required fields'
      );
      return;
    }

    const raw = this.form.getRawValue();
    const payload: Record<string, any> = {
      companyName: (raw.companyName || '').trim(),
      email: (raw.email || '').trim().toLowerCase(),
      website: (raw.website || '').trim(),
      companySize: raw.companySize || undefined,
      description: (raw.description || '').trim(),
      address: {
        line1: (raw.address.line1 || '').trim(),
        line2: (raw.address.line2 || '').trim() || undefined,
        city: raw.address.city || undefined,
        location: (raw.address.location || '').trim() || undefined,
        zip: (raw.address.zip || '').trim() || undefined
      },
      contactPerson: {
        name: (raw.contactPerson.name || '').trim(),
        email: (raw.contactPerson.email || '').trim().toLowerCase(),
        phone: {
          countryCode: String(raw.contactPerson.phoneCountryCode || '91').trim(),
          number: String(raw.contactPerson.phoneNumber || '').trim()
        }
      }
    };

    if (raw.mobileNumber) {
      payload.mobileNumber = {
        countryCode: String(raw.mobileCountryCode || '91').trim(),
        number: String(raw.mobileNumber).trim()
      };
    }

    if (this.logoId) {
      payload.logo = this.logoId;
    }

    this.submitting = true;
    this.subscriptions.push(
      this.profileService.updateMyProfile(payload).subscribe({
        next: (res) => {
          this.submitting = false;
          if (
            res?.response?.code === 200 ||
            res?.response?.code === 202 ||
            res?.companyName ||
            res?._id
          ) {
            this.layoutService.showActionNotification(
              MessageType.success,
              'Profile',
              res?.message || 'Company profile updated successfully'
            );
            const data = res?.data || res;
            if (data?.companyName) {
              this.patchProfile(data);
            }
            this.isEditMode = false;
            this.setFormEditable(false);
          } else {
            this.layoutService.showActionNotification(
              MessageType.danger,
              'Profile',
              res?.message || 'Unable to update company profile'
            );
          }
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.submitting = false;
          this.layoutService.showActionNotification(
            MessageType.danger,
            'Profile',
            err?.error?.message || 'Unable to update company profile'
          );
          this.cdr.detectChanges();
        }
      })
    );
  }

  isControlHasError(controlPath: string, validationType?: string): boolean {
    const control = this.form.get(controlPath);
    if (!control) {
      return false;
    }
    const touched = control.dirty || control.touched;
    if (!touched) {
      return false;
    }
    if (!validationType) {
      return control.invalid;
    }
    return control.hasError(validationType);
  }

  private saveKycDocument(card: KycDocCard, fileId: string, input: HTMLInputElement): void {
    const body: Record<string, any> = {
      subjectType: 'company',
      documentType: card.type,
      documentName: card.name,
      front: fileId
    };

    const request$ = card.doc?._id
      ? this.profileService.updateKycDocument({ ...body, _id: card.doc._id })
      : this.profileService.submitKycDocument(body);

    this.subscriptions.push(
      request$.subscribe({
        next: (res) => {
          card.uploading = false;
          input.value = '';
          const data = res?.data || res;
          if (data?.kycStatus) {
            this.kycStatus = data.kycStatus;
          }
          if (
            res?.response?.code === 200 ||
            res?.response?.code === 201 ||
            res?.response?.code === 202 ||
            data?.item ||
            data?._id
          ) {
            this.layoutService.showActionNotification(
              MessageType.success,
              'KYC',
              res?.message || `${card.name} saved successfully`
            );
            this.loadKycPacket();
          } else {
            this.layoutService.showActionNotification(
              MessageType.danger,
              'KYC',
              res?.message || 'Unable to save KYC document'
            );
          }
          this.cdr.detectChanges();
        },
        error: (err) => {
          card.uploading = false;
          input.value = '';
          this.layoutService.showActionNotification(
            MessageType.danger,
            'KYC',
            err?.error?.message || 'Unable to save KYC document'
          );
          this.cdr.detectChanges();
        }
      })
    );
  }

  private setFormEditable(editable: boolean): void {
    if (!this.form) {
      return;
    }
    if (editable) {
      this.form.enable({ emitEvent: false });
    } else {
      this.form.disable({ emitEvent: false });
    }
  }

  private patchProfile(profile: any): void {
    const address = profile?.address || {};
    const contact = profile?.contactPerson || {};
    const phone = contact?.phone || {};
    const mobile = profile?.mobileNumber || {};

    this.profileSnapshot = profile;
    this.kycStatus = profile?.kycStatus || this.kycStatus || '';
    this.logoId = typeof profile?.logo === 'string' ? profile.logo : profile?.logo?._id || '';
    this.logoPreviewUrl = profile?.logoUrl || '';

    this.form.patchValue(
      {
        companyName: profile?.companyName || '',
        email: profile?.email || '',
        website: profile?.website || '',
        companySize: profile?.companySize || '',
        description: profile?.description || '',
        mobileCountryCode: mobile?.countryCode || '91',
        mobileNumber: mobile?.number || '',
        address: {
          line1: address?.line1 || '',
          line2: address?.line2 || '',
          city: this.asId(address?.city),
          location: address?.location || '',
          zip: address?.zip || ''
        },
        contactPerson: {
          name: contact?.name || '',
          email: contact?.email || '',
          phoneCountryCode: phone?.countryCode || '91',
          phoneNumber: phone?.number || ''
        }
      },
      { emitEvent: false }
    );

    this.setFormEditable(this.isEditMode);

    if (this.logoId && !this.logoPreviewUrl) {
      this.resolveLogoPreview(this.logoId);
    }
  }

  private loadCities(): void {
    this.subscriptions.push(
      this.citiesService.getCities(null).subscribe({
        next: (res) => {
          this.cities = this.extractItems(res).sort((a, b) =>
            String(a?.name || '').localeCompare(String(b?.name || ''))
          );
          this.cdr.detectChanges();
        },
        error: () => {
          this.cities = [];
        }
      })
    );
  }

  private extractItems(res: any): any[] {
    if (Array.isArray(res?.data?.items)) {
      return res.data.items;
    }
    if (Array.isArray(res?.data)) {
      return res.data;
    }
    if (Array.isArray(res?.items)) {
      return res.items;
    }
    return [];
  }

  private asId(value: any): string {
    if (!value) {
      return '';
    }
    if (typeof value === 'string') {
      return value;
    }
    return value._id || '';
  }

  private resolveLogoPreview(fileUploadId: string): void {
    this.subscriptions.push(
      this.uploadService.getUploadedFile(fileUploadId).subscribe({
        next: (res) => {
          const data = res?.data || res;
          this.logoPreviewUrl =
            data?.url ||
            data?.fileUrl ||
            data?.presignedUrl ||
            (typeof data === 'string' ? data : '') ||
            '';
          this.cdr.detectChanges();
        },
        error: () => {
          this.logoPreviewUrl = '';
        }
      })
    );
  }
}
