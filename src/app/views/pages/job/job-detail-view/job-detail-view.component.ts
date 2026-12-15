import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  JobDetailData,
  JobsService,
  RelatedJobItem,
  toJobDetail,
  toRelatedJob,
} from 'src/app/core/job/_services/job.service';

@Component({
  selector: 'app-job-detail-view',
  templateUrl: './job-detail-view.component.html',
  styleUrl: './job-detail-view.component.scss'
})
export class JobDetailViewComponent implements OnInit, OnDestroy {
  job: JobDetailData | null = null;
  relatedJobs: RelatedJobItem[] = [];
  safeMapUrl: SafeResourceUrl | null = null;
  loading = false;
  loadError = '';

  private routeSub?: Subscription;
  private jobSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private jobsService: JobsService,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        this.loading = false;
        this.job = null;
        this.relatedJobs = [];
        this.loadError = 'Job not found.';
        return;
      }
      this.loadJob(id);
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.jobSub?.unsubscribe();
  }

  loadJob(id: string): void {
    this.loading = true;
    this.loadError = '';
    this.job = null;
    this.relatedJobs = [];
    this.jobSub?.unsubscribe();
    this.jobSub = forkJoin({
      job: this.jobsService.getPublicJob(id),
      list: this.jobsService.getPublicJobs().pipe(catchError(() => of({ items: [], totalCount: 0 })))
    }).subscribe({
      next: ({ job, list }) => {
        this.job = toJobDetail(job);
        this.safeMapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.job.mapEmbedUrl);
        this.relatedJobs = (list.items || [])
          .filter((item) => String(item?._id) !== id)
          .slice(0, 3)
          .map((item, index) => toRelatedJob(item, index));
        this.loading = false;
        this.cdr.markForCheck();
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
      error: (err) => {
        this.loading = false;
        this.job = null;
        this.loadError = err?.error?.response?.message || err?.message || 'Could not load this job.';
        this.cdr.markForCheck();
      }
    });
  }

  toggleBookmark(): void {
    if (this.job) {
      this.job.bookmarked = !this.job.bookmarked;
    }
  }

  toggleRelatedBookmark(item: RelatedJobItem): void {
    item.bookmarked = !item.bookmarked;
  }

  applyForJob(): void {
    if (this.job) {
      this.job.applied = true;
    }
  }
}
