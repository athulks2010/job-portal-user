import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LayoutUtilsService, MessageType, QueryParamsModel } from '../../../../../core/_base/crud';
import { Job, JobsService } from '../../../../../core/job';
import { environment } from '../../../../../../environments/environment';

type JobsViewMode = 'list' | 'grid';
type JobsListMode = 'published' | 'drafts';

@Component({
  selector: 'app-jobs-list',
  templateUrl: './jobs-list.component.html',
  styleUrls: ['./jobs-list.component.scss']
})
export class JobsListComponent implements OnInit, OnDestroy {
  viewMode: JobsViewMode = 'list';
  listMode: JobsListMode = 'published';
  listLoading = false;

  companyId = '';

  jobs: Job[] = [];
  totalCount = 0;
  pageNumber = 1;
  pageSize = 10;
  searchText = '';
  statusFilter = '';

  readonly statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'Pending_Approval', label: 'Pending Approval' },
    { value: 'Active', label: 'Active' },
    { value: 'Paused', label: 'Paused' },
    { value: 'Closed', label: 'Closed' },
    { value: 'Expired', label: 'Expired' }
  ];

  private subscriptions: Subscription[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private jobService: JobsService,
    private layoutService: LayoutUtilsService
  ) {}

  ngOnInit(): void {
    this.resolveCompanySession();
    this.subscriptions.push(
      this.route.data.subscribe((data) => {
        this.listMode = data?.listMode === 'drafts' ? 'drafts' : 'published';
        this.statusFilter = '';
        this.pageNumber = 1;
        this.getJobs();
        this.cdr.detectChanges();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  get pageTitle(): string {
    return this.listMode === 'drafts' ? 'Draft Jobs' : 'Manage Jobs';
  }

  get pageSubtitle(): string {
    return this.listMode === 'drafts'
      ? 'Saved drafts waiting to be published'
      : 'Review, edit, and manage your published job postings';
  }

  get isDraftsView(): boolean {
    return this.listMode === 'drafts';
  }

  get showingFrom(): number {
    if (this.totalCount === 0) {
      return 0;
    }
    return (this.pageNumber - 1) * this.pageSize + 1;
  }

  get showingTo(): number {
    return Math.min(this.pageNumber * this.pageSize, this.totalCount);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalCount / this.pageSize) || 1);
  }

  getJobs(): void {
    if (!this.companyId) {
      return;
    }
    this.listLoading = true;
    let filter = `&companyId=${this.companyId}`;
    if (this.listMode === 'drafts') {
      filter += '&isDraft=true';
    } else {
      filter += '&isDraft=false';
      if (this.statusFilter) {
        filter += `&status=${encodeURIComponent(this.statusFilter)}`;
      }
    }
    const query = new QueryParamsModel(
      filter,
      'desc',
      'createdAt',
      this.pageNumber,
      this.pageSize,
      this.searchText || ''
    );

    this.subscriptions.push(
      this.jobService.getAllJobs(query).subscribe(
        (res) => {
          this.jobs = res?.items || [];
          this.totalCount = res?.totalCount || 0;
          this.listLoading = false;
          this.cdr.detectChanges();
        },
        () => {
          this.jobs = [];
          this.totalCount = 0;
          this.listLoading = false;
          this.cdr.detectChanges();
          this.layoutService.showActionNotification(
            MessageType.danger,
            'Load Failed',
            this.isDraftsView
              ? 'Unable to load draft jobs.'
              : 'Unable to load your job postings.'
          );
        }
      )
    );
  }

  onSearchChange(): void {
    this.pageNumber = 1;
    this.getJobs();
  }

  onStatusFilterChange(): void {
    this.pageNumber = 1;
    this.getJobs();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.pageNumber) {
      return;
    }
    this.pageNumber = page;
    this.getJobs();
  }

  openAddJob(): void {
    this.router.navigateByUrl('/employer/jobs/add');
  }

  openViewJob(job: Job): void {
    if (!job?._id) {
      return;
    }
    this.router.navigate(['/employer/jobs/view', job._id]);
  }

  openEditJob(job: Job): void {
    if (!job?._id) {
      return;
    }
    this.router.navigate(['/employer/jobs/edit', job._id]);
  }

  deleteJob(job: Job): void {
    if (!job?._id) {
      return;
    }
    const dialogRef = this.layoutService.confirmationPopup(
      'danger',
      'Delete Job',
      `Are you sure you want to delete "${job.title}"?`,
      'Delete',
      'Cancel'
    );
    this.subscriptions.push(
      dialogRef.afterClosed().subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }
        this.subscriptions.push(
          this.jobService.deleteJob(job._id).subscribe(
            (res) => {
              const code = Number(res?.response?.code);
              if (code === 200 || code === 202 || code === 204) {
                this.layoutService.showActionNotification(
                  MessageType.success,
                  'Job Deleted',
                  'Job posting removed successfully.'
                );
                this.getJobs();
              } else {
                this.layoutService.showActionNotification(
                  MessageType.danger,
                  'Delete Failed',
                  res?.response?.message || 'Unable to delete job.'
                );
              }
            },
            (error) => {
              this.layoutService.showActionNotification(
                MessageType.danger,
                'Delete Failed',
                error?.error?.response?.message || 'Unable to delete job.'
              );
            }
          )
        );
      })
    );
  }

  updateStatus(job: Job, status: string): void {
    if (!job?._id || !status) {
      return;
    }
    this.subscriptions.push(
      this.jobService.updateJobStatus({ _id: job._id, status }).subscribe(
        (res) => {
          const code = Number(res?.response?.code);
          if (code === 200 || code === 202) {
            this.layoutService.showActionNotification(
              MessageType.success,
              'Status Updated',
              res?.data?.quotaMessage || res?.response?.message || `Job marked as ${status}.`
            );
            this.getJobs();
          } else {
            this.layoutService.showActionNotification(
              MessageType.danger,
              'Update Failed',
              res?.response?.message || 'Unable to update status.'
            );
          }
        },
        (error) => {
          this.layoutService.showActionNotification(
            MessageType.danger,
            'Update Failed',
            error?.error?.response?.message || 'Unable to update status.'
          );
        }
      )
    );
  }

  statusClass(status?: string): string {
    switch (status) {
      case 'Active':
        return 'status-active';
      case 'Paused':
      case 'Closed':
      case 'Expired':
        return 'status-suspended';
      case 'Pending_Approval':
      case 'Pending_Company_Review':
        return 'status-pending';
      default:
        return 'status-info';
    }
  }

  formatStatus(status?: string): string {
    return status ? status.replace(/_/g, ' ') : 'Draft';
  }

  locationLabel(job: Job): string {
    const primary = job?.locations?.[0];
    if (!primary) {
      return 'Location not set';
    }
    return [primary.localityName, primary.cityName].filter(Boolean).join(', ') || 'Location not set';
  }

  salaryLabel(job: Job): string {
    if (job?.isSalaryDisclosed === false) {
      return 'Not disclosed';
    }
    if (job?.salaryMin != null && job?.salaryMax != null) {
      return `${job.salaryCurrency || 'INR'} ${job.salaryMin} - ${job.salaryMax}`;
    }
    if (job?.salaryMin != null) {
      return `${job.salaryCurrency || 'INR'} ${job.salaryMin}+`;
    }
    return 'Not specified';
  }

  trackByJobId(_index: number, job: Job): string {
    return job?._id || String(_index);
  }

  private resolveCompanySession(): void {
    const rawUser = localStorage.getItem(environment.userSession);
    if (!rawUser) {
      return;
    }
    try {
      const parsed = JSON.parse(rawUser);
      this.companyId = parsed?.userId || parsed?.companyId || '';
    } catch {
      // keep defaults
    }
  }
}
