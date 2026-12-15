import { Location } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import moment from 'moment';
import { of, Subject } from 'rxjs';
import { catchError, takeUntil } from 'rxjs/operators';
import { LayoutUtilsService, MessageType } from '../../../../../core/_base/crud';
import { JobService } from '../../../../../core/job';

const isTruthyFlag = (val: any): boolean => val === true || val === 'true';

@Component({
  selector: 'app-job-details-view',
  templateUrl: './job-details-view.component.html',
  styleUrls: ['./job-details-view.component.scss']
})
export class JobDetailsViewComponent implements OnInit, OnDestroy {
  selectedJob: any = null;
  loading = false;
  statusUpdating = false;

  private destroy$ = new Subject<void>();
  private loadJob$ = new Subject<void>();

  private colorPalette: string[] = [
    'tile-green',
    'tile-blue',
    'tile-amber',
    'tile-indigo',
    'tile-purple',
    'tile-teal'
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private location: Location,
    private jobService: JobService,
    private layoutService: LayoutUtilsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.activatedRoute.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = String(params.id || '').trim();
      if (id) {
        this.loadJob(id);
      } else {
        this.router.navigateByUrl('/employer/jobs/listings');
      }
    });
  }

  ngOnDestroy(): void {
    this.loadJob$.next();
    this.loadJob$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  goBack(): void {
    this.location.back();
  }

  closeJobDetails(): void {
    this.router.navigateByUrl('/employer/jobs/listings');
  }

  editJob(): void {
    if (!this.selectedJob?._id) {
      return;
    }
    this.router.navigateByUrl('/employer/jobs/edit/' + this.selectedJob._id);
  }

  updateStatus(status: string): void {
    if (!this.selectedJob?._id || !status || this.statusUpdating) {
      return;
    }
    this.statusUpdating = true;
    this.jobService
      .updateJobStatus({ _id: this.selectedJob._id, status })
      .pipe(
        catchError((err) => this.handleError(err)),
        takeUntil(this.destroy$)
      )
      .subscribe((res: any) => {
        this.statusUpdating = false;
        if (!this.isSuccess(res)) {
          this.showError(res?.response?.message || 'Unable to update status.');
          this.cdr.detectChanges();
          return;
        }
        this.layoutService.showActionNotification(
          MessageType.success,
          'Status Updated',
          res?.data?.quotaMessage || res?.response?.message || `Job marked as ${status}.`
        );
        this.loadJob(this.selectedJob._id);
      });
  }

  formatDate(date: any): string {
    if (!date) {
      return '-';
    }
    return moment(date).format('MMM D, YYYY');
  }

  getTimeAgo(date: any): string {
    if (!date) {
      return '-';
    }
    return moment(date).fromNow();
  }

  private loadJob(id: string): void {
    this.loadJob$.next();
    this.loading = true;
    this.selectedJob = null;
    this.cdr.detectChanges();

    this.jobService
      .getJob(id)
      .pipe(
        catchError((err) => this.handleError(err)),
        takeUntil(this.loadJob$),
        takeUntil(this.destroy$)
      )
      .subscribe((res: any) => {
        const job = res?.data?._id ? res.data : res?.data?.item || res?.data || res;
        if (!job?._id) {
          this.loading = false;
          this.selectedJob = null;
          this.cdr.detectChanges();
          return;
        }

        this.selectedJob = this.mapJobData(job);
        this.loading = false;
        this.cdr.detectChanges();
      });
  }

  private mapJobData(job: any): any {
    const title = String(job?.title || 'Untitled Job').trim();
    const isSuspend = isTruthyFlag(job?.isSuspend);
    const locations = Array.isArray(job?.locations) ? job.locations : [];
    const skills = Array.isArray(job?.skills) ? job.skills : [];

    const primaryLocation =
      locations.find((loc: any) => loc?.isPrimary) || locations[0] || null;

    const locationLabel = primaryLocation
      ? [primaryLocation.localityName || primaryLocation.locationName, primaryLocation.cityName]
          .filter((part: string) => !!String(part || '').trim())
          .join(', ') || '-'
      : '-';

    return {
      ...job,
      title,
      isSuspend,
      statusLabel: isSuspend ? 'Suspended' : String(job?.status || 'Draft').replace(/_/g, ' '),
      listingStatus: String(job?.status || 'Draft').replace(/_/g, ' '),
      locationLabel,
      experienceLabel: this.formatExperience(job),
      salaryLabel: this.formatSalary(job),
      skills,
      locations,
      avatarLetter: (title[0] || 'J').toUpperCase(),
      colorClass: this.colorPalette[title.length % this.colorPalette.length]
    };
  }

  private formatExperience(job: any): string {
    if (isTruthyFlag(job?.isFresher)) {
      return 'Fresher';
    }
    const min = Number(job?.minExperienceYears);
    const max = Number(job?.maxExperienceYears);
    if (Number.isFinite(min) && Number.isFinite(max) && (min > 0 || max > 0)) {
      return `${min} - ${max} yrs`;
    }
    if (Number.isFinite(min) && min > 0) {
      return `${min}+ yrs`;
    }
    return '-';
  }

  private formatSalary(job: any): string {
    if (job?.isSalaryDisclosed === false) {
      return 'Not disclosed';
    }
    const currency = String(job?.salaryCurrency || 'INR').trim() || 'INR';
    const min = job?.salaryMin;
    const max = job?.salaryMax;
    if (min != null && max != null) {
      return `${currency} ${min} - ${max}`;
    }
    if (min != null || max != null) {
      return `${currency} ${min ?? max}`;
    }
    return '-';
  }

  private isSuccess(res: any): boolean {
    const code = Number(res?.response?.code);
    return code === 200 || code === 201 || code === 202;
  }

  private showError(message: string): void {
    this.layoutService.showActionNotification(
      MessageType.danger,
      'Error',
      message || 'Something went wrong, please try again later.'
    );
  }

  private handleError(err: any) {
    this.showError(
      err?.error?.response?.message || err?.message || 'Something went wrong, please try again later.'
    );
    return of(null);
  }
}
