import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LayoutUtilsService, MessageType, QueryParamsModel } from '../../../../../core/_base/crud';
import { Job, JobService } from '../../../../../core/job';
import {
  AttributesService,
  CategoriesService,
  Category,
  QualificationsService,
  SelectedLocation,
  SkillsService
} from '../../../../../core/master-data';
import { environment } from '../../../../../../environments/environment';

interface CategoryCascadeLevel {
  label: string;
  options: Category[];
  selectedId: string;
}

@Component({
  selector: 'app-job-edit-view',
  templateUrl: './job-edit-view.component.html',
  styleUrls: ['./job-edit-view.component.scss']
})
export class JobEditViewComponent implements OnInit, OnDestroy {
  form !: FormGroup;
  isEditMode = false;
  submitting = false;
  loading = false;

  companyId = '';
  companyName = '';

  workModes: any[] = [];
  employmentTypes: any[] = [];
  noticePeriods: any[] = [];
  categories: Category[] = [];
  categoryCascade: CategoryCascadeLevel[] = [];
  private childrenMap = new Map<string, Category[]>();
  qualifications: any[] = [];
  skillsCatalog: any[] = [];
  selectedSkillId = '';

  selectedLocation: SelectedLocation | null = null;
  locationDisplay = '';

  readonly publishOptions = [
    { value: 'Draft', label: 'Save as Draft' },
    { value: 'Active', label: 'Publish Job' }
  ];

  private editingJobId: string | null = null;
  private subscriptions: Subscription[] = [];

  constructor(
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private jobService: JobService,
    private attributesService: AttributesService,
    private categoriesService: CategoriesService,
    private qualificationsService: QualificationsService,
    private skillsService: SkillsService,
    private layoutService: LayoutUtilsService
  ) {}

  ngOnInit(): void {
    this.resolveCompanySession();
    this.initForm();
    this.loadLookups();

    this.subscriptions.push(
      this.activatedRoute.params.subscribe((params) => {
        const id = params['id'];
        if (id && String(id).length > 0) {
          this.isEditMode = true;
          this.getJob(String(id));
        } else {
          this.isEditMode = false;
          this.editingJobId = null;
          this.resetForm();
        }
        this.cdr.detectChanges();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  get skillsArray(): FormArray {
    return this.form.get('skills') as FormArray;
  }

  get selectedSkills(): any[] {
    return this.skillsArray.controls.map((ctrl) => ctrl.value);
  }

  initForm(): void {
    this.form = this.fb.group({
      title: ['', Validators.compose([Validators.required, Validators.minLength(3)])],
      workMode: ['', Validators.compose([Validators.required])],
      employmentType: [''],
      categoryId: [''],
      subcategoryId: [''],
      qualificationId: [''],
      jobRoleName: [''],
      minExperienceYears: [0, Validators.compose([Validators.min(0)])],
      maxExperienceYears: [null, Validators.compose([Validators.min(0)])],
      isFresher: [false],
      noticePeriod: [''],
      salaryMin: [null, Validators.compose([Validators.min(0)])],
      salaryMax: [null, Validators.compose([Validators.min(0)])],
      isSalaryDisclosed: [true],
      vacanciesCount: [1, Validators.compose([Validators.required, Validators.min(1)])],
      jobDescription: [''],
      status: ['Draft', Validators.compose([Validators.required])],
      cityId: [''],
      cityName: [''],
      localityId: [''],
      localityName: [''],
      pincode: [''],
      skills: this.fb.array([])
    });
    this.initCategoryCascade('', '');
  }

  loadLookups(): void {
    const attrQuery = (type: string) =>
      new QueryParamsModel(`&attribute_type=${type}`, 'asc', 'name', 1, 100, '');
    const listQuery = new QueryParamsModel('', 'asc', 'name', 1, 200, '');

    this.subscriptions.push(
      this.attributesService.getAllAttributes(attrQuery('workmode')).subscribe((res) => {
        this.workModes = res?.items || [];
        this.cdr.detectChanges();
      })
    );
    this.subscriptions.push(
      this.attributesService.getAllAttributes(attrQuery('employeementtype')).subscribe((res) => {
        this.employmentTypes = res?.items || [];
        this.cdr.detectChanges();
      })
    );
    this.subscriptions.push(
      this.attributesService.getAllAttributes(attrQuery('noticeperiod')).subscribe((res) => {
        this.noticePeriods = res?.items || [];
        this.cdr.detectChanges();
      })
    );
    this.subscriptions.push(
      this.categoriesService.getAllCategories(listQuery).subscribe(
        (res) => {
          this.categories = this.normalizeCategories(res?.items || []);
          this.rebuildChildrenMap();
          this.initCategoryCascade(
            String(this.form?.get('categoryId')?.value || ''),
            String(this.form?.get('subcategoryId')?.value || '')
          );
          this.cdr.detectChanges();
        },
        () => {
          this.categories = [];
          this.childrenMap = new Map();
          this.initCategoryCascade('', '');
          this.cdr.detectChanges();
        }
      )
    );
    this.subscriptions.push(
      this.qualificationsService.getAllQualifications(listQuery).subscribe((res) => {
        this.qualifications = res?.items || [];
        this.cdr.detectChanges();
      })
    );
    this.subscriptions.push(
      this.skillsService.getAllSkills(listQuery).subscribe((res) => {
        this.skillsCatalog = res?.items || [];
        this.cdr.detectChanges();
      })
    );
  }

  getJob(id: string): void {
    this.loading = true;
    this.subscriptions.push(
      this.jobService.getJob(id).subscribe(
        (res) => {
          this.loading = false;
          const code = Number(res?.response?.code);
          const job = res?.data?._id ? res.data : res?.data?.item;
          if ((code === 200 || code === 201) && job?._id) {
            this.editingJobId = job._id;
            this.patchFormFromJob(job);
          } else {
            this.layoutService.showActionNotification(
              MessageType.danger,
              'Load Failed',
              res?.response?.message || 'Unable to load job details.'
            );
            this.cancelForm();
          }
          this.cdr.detectChanges();
        },
        (error) => {
          this.loading = false;
          this.cdr.detectChanges();
          this.layoutService.showActionNotification(
            MessageType.danger,
            'Load Failed',
            error?.error?.response?.message || 'Unable to load job details.'
          );
          this.cancelForm();
        }
      )
    );
  }

  onCategoryCascadeChange(levelIndex: number, selectedId: string): void {
    if (!this.categoryCascade[levelIndex]) {
      return;
    }

    this.categoryCascade[levelIndex].selectedId = String(selectedId || '');
    this.categoryCascade = this.categoryCascade.slice(0, levelIndex + 1);

    if (selectedId) {
      const children = this.getSelectableChildren(String(selectedId));
      if (children.length) {
        this.categoryCascade.push({
          label: levelIndex === 0 ? 'Subcategory' : `Subcategory (level ${levelIndex + 2})`,
          options: children,
          selectedId: ''
        });
      }
    }

    this.syncCategoryFormFields();
    this.cdr.detectChanges();
  }

  onLocationSelected(location: SelectedLocation): void {
    this.selectedLocation = location;
    this.locationDisplay = [location.localityName, location.cityName].filter(Boolean).join(', ');
    this.form.patchValue({
      cityId: location.cityId || '',
      cityName: location.cityName || '',
      localityId: location.localityId || '',
      localityName: location.localityName || ''
    });
  }

  addSelectedSkill(): void {
    if (!this.selectedSkillId) {
      return;
    }
    const alreadyAdded = this.skillsArray.controls.some(
      (ctrl) => ctrl.value?.skillId === this.selectedSkillId
    );
    if (alreadyAdded) {
      this.layoutService.showActionNotification(
        MessageType.warning,
        'Skill Already Added',
        'This skill is already in the list.'
      );
      return;
    }
    const skill = this.skillsCatalog.find((item) => item._id === this.selectedSkillId);
    if (!skill) {
      return;
    }
    this.skillsArray.push(
      this.fb.group({
        skillId: [skill._id, Validators.required],
        skillName: [skill.name || ''],
        isMandatory: [true]
      })
    );
    this.selectedSkillId = '';
  }

  removeSkill(index: number): void {
    this.skillsArray.removeAt(index);
  }

  onSubmit(publishStatus?: string): void {
    const controls = this.form.controls;
    if (publishStatus) {
      this.form.patchValue({ status: publishStatus });
    }

    if (this.form.invalid) {
      Object.keys(controls).forEach((controlName) => controls[controlName].markAsTouched());
      this.layoutService.showActionNotification(
        MessageType.warning,
        'Incomplete Form',
        'Please fill all required fields.'
      );
      return;
    }

    if (!this.companyId) {
      this.layoutService.showActionNotification(
        MessageType.danger,
        'Company Missing',
        'Unable to resolve company account. Please sign in again.'
      );
      return;
    }

    const payload = this.buildJobPayload();
    this.submitting = true;

    const request$ = this.editingJobId
      ? this.jobService.updateJob({ ...payload, _id: this.editingJobId })
      : this.jobService.addJob(payload);

    this.subscriptions.push(
      request$.subscribe(
        (res) => {
          this.submitting = false;
          this.cdr.detectChanges();
          const code = Number(res?.response?.code);
          if (code === 200 || code === 201 || code === 202) {
            const savedAsDraft = String(payload?.status || '') === 'Draft';
            this.layoutService.showActionNotification(
              MessageType.success,
              savedAsDraft
                ? 'Draft Saved'
                : this.editingJobId
                  ? 'Job Updated'
                  : 'Job Created',
              res?.data?.quotaMessage ||
                res?.response?.message ||
                (savedAsDraft ? 'Job saved as draft.' : 'Job saved successfully.')
            );
            this.router.navigateByUrl(
              savedAsDraft ? '/employer/jobs/drafts' : '/employer/jobs/listings'
            );
          } else {
            this.layoutService.showActionNotification(
              MessageType.danger,
              'Save Failed',
              res?.response?.message || 'Unable to save job posting.'
            );
          }
        },
        (error) => {
          this.submitting = false;
          this.cdr.detectChanges();
          this.layoutService.showActionNotification(
            MessageType.danger,
            'Save Failed',
            error?.error?.response?.message || error?.error?.message || 'Something went wrong.'
          );
        }
      )
    );
  }

  cancelForm(): void {
    this.router.navigateByUrl('/employer/jobs/listings');
  }

  isControlHasError(controlName: string, validationType : string = undefined): boolean {
    const control = this.form?.controls?.[controlName];
    if (!control) {
      return false;
    }
    if (validationType) {
      return control.hasError(validationType) && (control.dirty || control.touched);
    }
    return !!(control.errors && (control.dirty || control.touched));
  }

  private patchFormFromJob(job: Job): void {
    while (this.skillsArray.length) {
      this.skillsArray.removeAt(0);
    }
    (job.skills || []).forEach((skill) => {
      this.skillsArray.push(
        this.fb.group({
          skillId: [skill.skillId, Validators.required],
          skillName: [skill.skillName || ''],
          isMandatory: [skill.isMandatory !== false]
        })
      );
    });

    const primary = job.locations?.[0];
    this.selectedLocation = primary
      ? {
          cityId: primary.cityId || '',
          localityId: primary.localityId || null,
          cityName: primary.cityName || '',
          localityName: primary.localityName || '',
          coordinates: primary.location?.coordinates || [0, 0]
        }
      : null;
    this.locationDisplay = this.locationLabelFromJob(job);

    this.form.patchValue({
      title: job.title || '',
      workMode: job.workMode || '',
      employmentType: job.employmentType || '',
      categoryId: job.categoryId || '',
      subcategoryId: job.subcategoryId || '',
      qualificationId: job.qualificationId || '',
      jobRoleName: job.jobRoleName || '',
      minExperienceYears: job.minExperienceYears ?? 0,
      maxExperienceYears: job.maxExperienceYears ?? null,
      isFresher: !!job.isFresher,
      noticePeriod: job.noticePeriod || '',
      salaryMin: job.salaryMin ?? null,
      salaryMax: job.salaryMax ?? null,
      isSalaryDisclosed: job.isSalaryDisclosed !== false,
      vacanciesCount: job.vacanciesCount || 1,
      jobDescription: job.jobDescription || '',
      status: job.status || 'Draft',
      cityId: primary?.cityId || '',
      cityName: primary?.cityName || '',
      localityId: primary?.localityId || '',
      localityName: primary?.localityName || '',
      pincode: primary?.pincode || ''
    });

    this.initCategoryCascade(String(job.categoryId || ''), String(job.subcategoryId || ''));
  }

  private locationLabelFromJob(job: Job): string {
    const primary = job?.locations?.[0];
    if (!primary) {
      return '';
    }
    return [primary.localityName, primary.cityName].filter(Boolean).join(', ') || '';
  }

  buildJobPayload(): any {
    const value = this.form.getRawValue();
    const category = this.findCategoryById(value.categoryId);
    const subcategory = this.findCategoryById(value.subcategoryId);
    const qualification = this.qualifications.find(
      (item) => String(item._id) === String(value.qualificationId || '')
    );

    const toNumber = (input: any) =>
      input === null || input === '' ? undefined : Number(input);

    const payload: any = {
      title: value.title?.trim(),
      companyId: this.companyId,
      companyName: this.companyName,
      workMode: value.workMode,
      employmentType: value.employmentType || undefined,
      categoryId: value.categoryId || undefined,
      categoryName: category?.name || undefined,
      subcategoryId: value.subcategoryId || undefined,
      subcategoryName: subcategory?.name || undefined,
      qualificationId: value.qualificationId || undefined,
      qualificationName: qualification?.name || undefined,
      jobRoleName: value.jobRoleName || undefined,
      minExperienceYears: toNumber(value.minExperienceYears),
      maxExperienceYears: toNumber(value.maxExperienceYears),
      isFresher: !!value.isFresher,
      noticePeriod: value.noticePeriod || undefined,
      salaryCurrency: 'INR',
      salaryMin: toNumber(value.salaryMin),
      salaryMax: toNumber(value.salaryMax),
      isSalaryDisclosed: !!value.isSalaryDisclosed,
      vacanciesCount: Number(value.vacanciesCount) || 1,
      jobDescription: value.jobDescription || undefined,
      status: value.status || 'Draft',
      skills: (value.skills || []).map((skill: any) => ({
        skillId: skill.skillId,
        skillName: skill.skillName,
        isMandatory: !!skill.isMandatory
      }))
    };

    if (value.cityId && value.cityName) {
      payload.locations = [
        {
          cityId: value.cityId,
          cityName: value.cityName,
          localityId: value.localityId || undefined,
          localityName: value.localityName || undefined,
          pincode: value.pincode || undefined,
          isPrimary: true,
          location: this.selectedLocation?.coordinates
            ? { type: 'Point', coordinates: this.selectedLocation.coordinates }
            : undefined
        }
      ];
    }

    return payload;
  }

  private resetForm(): void {
    while (this.skillsArray.length) {
      this.skillsArray.removeAt(0);
    }
    this.selectedSkillId = '';
    this.selectedLocation = null;
    this.locationDisplay = '';
    this.form.reset({
      title: '',
      workMode: '',
      employmentType: '',
      categoryId: '',
      subcategoryId: '',
      qualificationId: '',
      jobRoleName: '',
      minExperienceYears: 0,
      maxExperienceYears: null,
      isFresher: false,
      noticePeriod: '',
      salaryMin: null,
      salaryMax: null,
      isSalaryDisclosed: true,
      vacanciesCount: 1,
      jobDescription: '',
      status: 'Draft',
      cityId: '',
      cityName: '',
      localityId: '',
      localityName: '',
      pincode: ''
    });
    this.initCategoryCascade('', '');
  }

  private resolveCompanySession(): void {
    const rawUser = localStorage.getItem(environment.userSession);
    if (!rawUser) {
      return;
    }
    try {
      const parsed = JSON.parse(rawUser);
      this.companyId = parsed?.userId || parsed?.companyId || '';
      this.companyName =
        parsed?.companyName || parsed?.name || parsed?.email?.split('@')[0] || 'Company';
    } catch {
      // keep defaults
    }
  }

  private rebuildChildrenMap(): void {
    this.childrenMap = new Map<string, Category[]>();
    for (const item of this.categories || []) {
      const parentId = this.getParentId(item);
      if (!parentId) {
        continue;
      }
      if (!this.childrenMap.has(parentId)) {
        this.childrenMap.set(parentId, []);
      }
      this.childrenMap.get(parentId)!.push(item);
    }
  }

  private getParentId(item: Category | any): string {
    const raw = item?.parent_id ?? item?.parentId ?? null;
    if (raw == null || raw === '') {
      return '';
    }
    if (typeof raw === 'object') {
      return String(raw._id || raw.id || '').trim();
    }
    return String(raw).trim();
  }

  private normalizeCategories(items: any[]): Category[] {
    return (items || []).map((item) => {
      const parentId = this.getParentId(item);
      return {
        ...item,
        _id: item?._id != null ? String(item._id) : item?._id,
        parent_id: parentId || null,
        name: item?.name || '',
        isSuspend: !!item?.isSuspend
      } as Category;
    });
  }

  private getSelectableChildren(parentId: string): Category[] {
    const source = parentId
      ? this.childrenMap.get(String(parentId)) || []
      : (this.categories || []).filter((c) => !this.getParentId(c));

    return source
      .filter((c) => !c.isSuspend)
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  }

  private initCategoryCascade(categoryId: string, subcategoryId: string): void {
    const roots = this.getSelectableChildren('');
    this.categoryCascade = [
      {
        label: 'Category',
        options: roots,
        selectedId: ''
      }
    ];

    if (!this.categories.length) {
      this.syncCategoryFormFields();
      return;
    }

    let leafId = String(subcategoryId || categoryId || '');
    if (leafId && !this.findCategoryById(leafId)) {
      leafId = String(categoryId || '');
    }

    if (!leafId) {
      this.syncCategoryFormFields();
      return;
    }

    const pathIds = this.getAncestorPathIds(leafId);
    if (!pathIds.includes(leafId)) {
      pathIds.push(leafId);
    }

    pathIds.forEach((id, index) => {
      if (!this.categoryCascade[index]) {
        return;
      }
      this.categoryCascade[index].selectedId = id;
      const children = this.getSelectableChildren(id);
      if (children.length) {
        this.categoryCascade.push({
          label: index === 0 ? 'Subcategory' : `Subcategory (level ${index + 2})`,
          options: children,
          selectedId: ''
        });
      }
    });

    this.syncCategoryFormFields();
  }

  private getAncestorPathIds(categoryId: string): string[] {
    const parts: string[] = [];
    let currentId = String(categoryId || '');
    const guard = new Set<string>();

    while (currentId && !guard.has(currentId)) {
      guard.add(currentId);
      const current = this.findCategoryById(currentId);
      if (!current) {
        break;
      }
      parts.unshift(currentId);
      currentId = this.getParentId(current);
    }

    return parts;
  }

  private syncCategoryFormFields(): void {
    if (!this.form) {
      return;
    }

    const selectedIds = (this.categoryCascade || [])
      .map((level) => String(level.selectedId || ''))
      .filter(Boolean);

    const categoryId = selectedIds[0] || '';
    const subcategoryId = selectedIds.length > 1 ? selectedIds[selectedIds.length - 1] : '';

    this.form.patchValue(
      {
        categoryId,
        subcategoryId: subcategoryId && subcategoryId !== categoryId ? subcategoryId : ''
      },
      { emitEvent: false }
    );
  }

  private findCategoryById(id: string | null | undefined): Category | undefined {
    const key = String(id || '');
    if (!key) {
      return undefined;
    }
    return (this.categories || []).find((c) => String(c._id) === key);
  }
}