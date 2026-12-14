import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthDialogService } from '../../../core/auth';
import {
  JobListingItem,
  JobsService,
  toJobListing,
} from 'src/app/core/job/_services/job.service';

interface FilterOption {
  label: string;
  selected: boolean;
}

export type DatePostedKey = 'all' | 'lastHour' | 'last24Hours' | 'last7Days' | 'last14Days' | 'last30Days';

@Component({
  selector: 'app-job',
  templateUrl: './job.component.html',
  styleUrls: ['./job.component.scss']
})
export class JobComponent implements OnInit, OnDestroy {
  @ViewChild('listingTop') listingTop?: ElementRef<HTMLElement>;
  keyword = '';
  location = '';
  selectedCategory = '';

  jobTypeOptions: FilterOption[] = [];
  experienceOptions: FilterOption[] = [];
  showMoreExperience = false;

  selectedDatePosted: DatePostedKey = 'all';
  datePostedOptions: { key: DatePostedKey; label: string }[] = ALL_DATE_POSTED_OPTIONS;

  showSalaryFilter = false;
  salarySliderMin = 0;
  salarySliderMax = 0;
  salaryStep = 5000;
  salaryMaxFilter = 0;
  selectedTag = '';
  sortBy: 'newest' | 'default' | 'salaryHigh' | 'salaryLow' = 'newest';
  pageSize = 10;
  currentPage = 1;
  mobileFiltersOpen = false;

  categories: string[] = [];
  tags: string[] = [];
  jobs: JobListingItem[] = [];
  loading = false;
  loadError = '';

  private querySub?: Subscription;
  private jobsSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private jobsService: JobsService,
    private cdr: ChangeDetectorRef
  , private authDialog: AuthDialogService) {}

  openEmployerRegister(): void {
    this.authDialog.open('register', 'employer');
  }

  ngOnInit(): void {
    this.querySub = this.route.queryParams.subscribe((params) => {
      if (params['keyword'] !== undefined) {
        this.keyword = params['keyword'];
      }
      if (params['location'] !== undefined) {
        this.location = params['location'];
      }
      this.currentPage = 1;
    });
    this.loadJobs();
  }

  ngOnDestroy(): void {
    this.querySub?.unsubscribe();
    this.jobsSub?.unsubscribe();
  }

  loadJobs(): void {
    this.loading = true;
    this.loadError = '';
    this.jobsSub?.unsubscribe();
    this.jobsSub = this.jobsService.getPublicJobs().subscribe({
      next: (result) => {
        this.jobs = result.items.map((item, index) => toJobListing(item, index));
        this.categories = uniqueValues(this.jobs.map((job) => job.category).filter((name) => name && name !== 'General'));
        this.rebuildFilters();
        this.loading = false;
        this.currentPage = 1;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.jobs = [];
        this.categories = [];
        this.tags = [];
        this.jobTypeOptions = [];
        this.experienceOptions = [];
        this.showSalaryFilter = false;
        this.datePostedOptions = ALL_DATE_POSTED_OPTIONS.filter((opt) => opt.key === 'all');
        this.loading = false;
        this.loadError = err?.error?.response?.message || err?.message || 'Could not load jobs from the server.';
        this.cdr.markForCheck();
      }
    });
  }

  get visibleExperienceOptions(): FilterOption[] {
    if (this.showMoreExperience || this.experienceOptions.length <= 5) {
      return this.experienceOptions;
    }
    return this.experienceOptions.slice(0, 5);
  }

  get salaryRangeLabel(): string {
    return `${formatSalaryAmount(this.salarySliderMin)} - ${formatSalaryAmount(this.salaryMaxFilter)}`;
  }

  get filteredJobs(): JobListingItem[] {
    const kw = this.keyword.trim().toLowerCase();
    const loc = this.location.trim().toLowerCase();
    const selectedTypes = this.jobTypeOptions.filter((option) => option.selected).map((option) => option.label);
    const selectedExp = this.experienceOptions.filter((option) => option.selected).map((option) => option.label);

    let result = this.jobs.filter((job) => {
      if (
        kw &&
        !job.title.toLowerCase().includes(kw) &&
        !job.company.toLowerCase().includes(kw) &&
        !job.tags.some((t) => t.toLowerCase().includes(kw))
      ) {
        return false;
      }

      if (loc && !job.location.toLowerCase().includes(loc)) {
        return false;
      }

      if (this.selectedCategory && job.category !== this.selectedCategory) {
        return false;
      }

      if (selectedTypes.length > 0 && !selectedTypes.includes(job.jobTypeLabel)) {
        return false;
      }

      if (!this.matchesDatePosted(job.postedHoursAgo)) {
        return false;
      }

      if (selectedExp.length > 0 && !selectedExp.includes(job.experienceLabel)) {
        return false;
      }

      if (this.showSalaryFilter && job.salaryMax > 0 && job.salaryMin > this.salaryMaxFilter) {
        return false;
      }

      if (this.selectedTag && !job.tags.includes(this.selectedTag)) {
        return false;
      }

      return true;
    });

    if (this.sortBy === 'newest') {
      result = [...result].sort((a, b) => a.postedHoursAgo - b.postedHoursAgo);
    } else if (this.sortBy === 'salaryHigh') {
      result = [...result].sort((a, b) => b.salaryMax - a.salaryMax);
    } else if (this.sortBy === 'salaryLow') {
      result = [...result].sort((a, b) => a.salaryMin - b.salaryMin);
    }

    return result;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredJobs.length / this.pageSize));
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get pagedJobs(): JobListingItem[] {
    const safePage = Math.min(this.currentPage, this.totalPages);
    const start = (safePage - 1) * this.pageSize;
    return this.filteredJobs.slice(start, start + this.pageSize);
  }

  get showingFrom(): number {
    if (this.filteredJobs.length === 0) {
      return 0;
    }
    return (Math.min(this.currentPage, this.totalPages) - 1) * this.pageSize + 1;
  }

  get showingTo(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredJobs.length);
  }

  onSearchSubmit(): void {
    this.currentPage = 1;
  }

  onFilterChange(): void {
    this.currentPage = 1;
  }

  selectDatePosted(key: DatePostedKey): void {
    this.selectedDatePosted = key;
    this.currentPage = 1;
  }

  toggleTag(tag: string): void {
    this.selectedTag = this.selectedTag === tag ? '' : tag;
    this.currentPage = 1;
  }

  toggleBookmark(job: JobListingItem): void {
    job.bookmarked = !job.bookmarked;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.listingTop?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  openMobileFilters(): void {
    this.mobileFiltersOpen = true;
  }

  closeMobileFilters(): void {
    this.mobileFiltersOpen = false;
  }

  resetFilters(): void {
    this.keyword = '';
    this.location = '';
    this.selectedCategory = '';
    this.jobTypeOptions.forEach((option) => option.selected = false);
    this.experienceOptions.forEach((option) => option.selected = false);
    this.selectedDatePosted = 'all';
    this.salaryMaxFilter = this.salarySliderMax;
    this.selectedTag = '';
    this.sortBy = 'newest';
    this.currentPage = 1;
  }

  private rebuildFilters(): void {
    const selectedTypes = new Set(this.jobTypeOptions.filter((option) => option.selected).map((option) => option.label));
    const selectedExp = new Set(this.experienceOptions.filter((option) => option.selected).map((option) => option.label));

    this.jobTypeOptions = uniqueValues(this.jobs.map((job) => job.jobTypeLabel))
      .sort((a, b) => a.localeCompare(b))
      .map((label) => ({ label, selected: selectedTypes.has(label) }));

    this.experienceOptions = uniqueValues(this.jobs.map((job) => job.experienceLabel))
      .map((label) => ({ label, selected: selectedExp.has(label) }));
    if (this.experienceOptions.length <= 5) {
      this.showMoreExperience = false;
    }

    this.tags = uniqueValues(this.jobs.reduce<string[]>((names, job) => names.concat(job.tags), []));
    if (this.selectedTag && !this.tags.includes(this.selectedTag)) {
      this.selectedTag = '';
    }

    this.datePostedOptions = ALL_DATE_POSTED_OPTIONS.filter((option) =>
      option.key === 'all' || this.jobs.some((job) => matchesDateWindow(job.postedHoursAgo, option.key))
    );
    if (!this.datePostedOptions.some((option) => option.key === this.selectedDatePosted)) {
      this.selectedDatePosted = 'all';
    }

    const disclosed = this.jobs.filter((job) => job.salaryMax > 0 || job.salaryMin > 0);
    this.showSalaryFilter = disclosed.length > 0;
    if (!this.showSalaryFilter) {
      this.salarySliderMin = 0;
      this.salarySliderMax = 0;
      this.salaryMaxFilter = 0;
      return;
    }

    const highest = Math.max(...disclosed.map((job) => Math.max(job.salaryMin, job.salaryMax)));
    this.salarySliderMin = 0;
    this.salarySliderMax = roundSalary(highest);
    this.salaryStep = this.salarySliderMax > 100000 ? 10000 : 5000;
    if (this.salaryMaxFilter <= 0 || this.salaryMaxFilter > this.salarySliderMax) {
      this.salaryMaxFilter = this.salarySliderMax;
    }
  }

  private matchesDatePosted(hoursAgo: number): boolean {
    return matchesDateWindow(hoursAgo, this.selectedDatePosted);
  }
}

const ALL_DATE_POSTED_OPTIONS: { key: DatePostedKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'lastHour', label: 'Last Hour' },
  { key: 'last24Hours', label: 'Last 24 Hours' },
  { key: 'last7Days', label: 'Last 7 Days' },
  { key: 'last14Days', label: 'Last 14 Days' },
  { key: 'last30Days', label: 'Last 30 Days' }
];

function matchesDateWindow(hoursAgo: number, key: DatePostedKey): boolean {
  switch (key) {
    case 'lastHour':
      return hoursAgo <= 1;
    case 'last24Hours':
      return hoursAgo <= 24;
    case 'last7Days':
      return hoursAgo <= 24 * 7;
    case 'last14Days':
      return hoursAgo <= 24 * 14;
    case 'last30Days':
      return hoursAgo <= 24 * 30;
    default:
      return true;
  }
}

function roundSalary(amount: number): number {
  if (amount <= 0) {
    return 0;
  }
  const step = amount > 100000 ? 10000 : 5000;
  return Math.ceil(amount / step) * step;
}

function formatSalaryAmount(amount: number): string {
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    const label = Number.isInteger(lakhs) ? lakhs.toFixed(0) : lakhs.toFixed(1);
    return `₹${label}L`;
  }
  if (amount >= 1000) {
    return `₹${Math.round(amount / 1000)}k`;
  }
  return `₹${Math.round(amount)}`;
}

function uniqueValues(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}
