import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthDialogService } from '../../../core/auth';

export type JobTypeKey = 'freelance' | 'fullTime' | 'internship' | 'partTime' | 'temporary';
export type DatePostedKey = 'all' | 'lastHour' | 'last24Hours' | 'last7Days' | 'last14Days' | 'last30Days';
export type ExperienceKey = 'fresh' | 'oneYear' | 'twoYears' | 'threeYears' | 'fourYears' | 'fivePlus';

export interface JobListingItem {
  id: number;
  title: string;
  company: string;
  companyCode: string;
  badgeVariant: 'primary' | 'dark' | 'warning' | 'success' | 'danger' | 'info';
  category: string;
  location: string;
  postedText: string;
  postedHoursAgo: number;
  salaryText: string;
  salaryMin: number;
  salaryMax: number;
  jobType: JobTypeKey;
  jobTypeLabel: string;
  privacyLabel?: 'Private' | 'Public';
  isUrgent?: boolean;
  experience: ExperienceKey;
  tags: string[];
  bookmarked: boolean;
}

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

  jobTypes: Record<JobTypeKey, boolean> = {
    freelance: false,
    fullTime: false,
    internship: false,
    partTime: false,
    temporary: false
  };

  selectedDatePosted: DatePostedKey = 'all';

  experienceLevels: Record<ExperienceKey, boolean> = {
    fresh: false,
    oneYear: false,
    twoYears: false,
    threeYears: false,
    fourYears: false,
    fivePlus: false
  };

  showMoreExperience = false;
  salaryMaxFilter = 120000;
  selectedTag = '';
  sortBy: 'newest' | 'default' | 'salaryHigh' | 'salaryLow' = 'newest';
  pageSize = 10;
  currentPage = 1;
  mobileFiltersOpen = false;

  readonly categories: string[] = [
    'Design & Creative',
    'Development & IT',
    'Marketing & Sales',
    'Accounting / Finance',
    'Healthcare',
    'Customer Service'
  ];

  readonly datePostedOptions: { key: DatePostedKey; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'lastHour', label: 'Last Hour' },
    { key: 'last24Hours', label: 'Last 24 Hours' },
    { key: 'last7Days', label: 'Last 7 Days' },
    { key: 'last14Days', label: 'Last 14 Days' },
    { key: 'last30Days', label: 'Last 30 Days' }
  ];

  readonly primaryExperienceOptions: { key: ExperienceKey; label: string }[] = [
    { key: 'fresh', label: 'Fresh' },
    { key: 'oneYear', label: '1 Year' },
    { key: 'twoYears', label: '2 Years' },
    { key: 'threeYears', label: '3 Years' },
    { key: 'fourYears', label: '4 Years' }
  ];

  readonly tags: string[] = [
    'App',
    'Administrative',
    'Android',
    'Wordpress',
    'Design',
    'React'
  ];

  readonly jobs: JobListingItem[] = [
    {
      id: 1,
      title: 'Software Engineer (Android), Libraries',
      company: 'Segment',
      companyCode: 'SG',
      badgeVariant: 'primary',
      category: 'Development & IT',
      location: 'Kochi, Kerala',
      postedText: '11 hours ago',
      postedHoursAgo: 11,
      salaryText: '₹45k - ₹65k',
      salaryMin: 45000,
      salaryMax: 65000,
      jobType: 'fullTime',
      jobTypeLabel: 'Full Time',
      privacyLabel: 'Private',
      isUrgent: true,
      experience: 'twoYears',
      tags: ['Android', 'App'],
      bookmarked: false
    },
    {
      id: 2,
      title: 'Recruiting Coordinator',
      company: 'Catalyst',
      companyCode: 'CT',
      badgeVariant: 'dark',
      category: 'Customer Service',
      location: 'Trivandrum, Kerala',
      postedText: '6 hours ago',
      postedHoursAgo: 6,
      salaryText: '₹28k - ₹38k',
      salaryMin: 28000,
      salaryMax: 38000,
      jobType: 'freelance',
      jobTypeLabel: 'Freelance',
      privacyLabel: 'Private',
      isUrgent: true,
      experience: 'oneYear',
      tags: ['Administrative'],
      bookmarked: false
    },
    {
      id: 3,
      title: 'Product Manager, Studio',
      company: 'Invision',
      companyCode: 'IN',
      badgeVariant: 'danger',
      category: 'Design & Creative',
      location: 'Kozhikode, Kerala',
      postedText: '2 days ago',
      postedHoursAgo: 48,
      salaryText: '₹55k - ₹80k',
      salaryMin: 55000,
      salaryMax: 80000,
      jobType: 'partTime',
      jobTypeLabel: 'Part Time',
      privacyLabel: 'Private',
      isUrgent: true,
      experience: 'threeYears',
      tags: ['Design', 'App'],
      bookmarked: false
    },
    {
      id: 4,
      title: 'Senior Product Designer',
      company: 'Upwork',
      companyCode: 'UP',
      badgeVariant: 'success',
      category: 'Design & Creative',
      location: 'Kochi, Kerala',
      postedText: '4 days ago',
      postedHoursAgo: 96,
      salaryText: '₹60k - ₹90k',
      salaryMin: 60000,
      salaryMax: 90000,
      jobType: 'temporary',
      jobTypeLabel: 'Temporary',
      privacyLabel: 'Private',
      isUrgent: true,
      experience: 'fourYears',
      tags: ['Design', 'React'],
      bookmarked: false
    },
    {
      id: 5,
      title: 'Senior Full Stack Engineer, Creator Success',
      company: 'Medium',
      companyCode: 'MD',
      badgeVariant: 'dark',
      category: 'Development & IT',
      location: 'Thrissur, Kerala',
      postedText: '1 day ago',
      postedHoursAgo: 24,
      salaryText: '₹70k - ₹110k',
      salaryMin: 70000,
      salaryMax: 110000,
      jobType: 'fullTime',
      jobTypeLabel: 'Full Time',
      privacyLabel: 'Private',
      isUrgent: true,
      experience: 'fivePlus',
      tags: ['React', 'App'],
      bookmarked: false
    },
    {
      id: 6,
      title: 'Software Engineer (Android), Libraries',
      company: 'Figma',
      companyCode: 'FG',
      badgeVariant: 'info',
      category: 'Development & IT',
      location: 'Ernakulam, Kerala',
      postedText: '5 days ago',
      postedHoursAgo: 120,
      salaryText: '₹50k - ₹75k',
      salaryMin: 50000,
      salaryMax: 75000,
      jobType: 'freelance',
      jobTypeLabel: 'Freelance',
      privacyLabel: 'Private',
      isUrgent: true,
      experience: 'twoYears',
      tags: ['Android', 'Wordpress'],
      bookmarked: false
    },
    {
      id: 7,
      title: 'Digital Marketing Executive',
      company: 'Malabar Retail',
      companyCode: 'MR',
      badgeVariant: 'warning',
      category: 'Marketing & Sales',
      location: 'Kannur, Kerala',
      postedText: '3 hours ago',
      postedHoursAgo: 3,
      salaryText: '₹22k - ₹32k',
      salaryMin: 22000,
      salaryMax: 32000,
      jobType: 'fullTime',
      jobTypeLabel: 'Full Time',
      privacyLabel: 'Public',
      isUrgent: false,
      experience: 'fresh',
      tags: ['Wordpress', 'Administrative'],
      bookmarked: false
    },
    {
      id: 8,
      title: 'Senior Accounts Officer',
      company: 'Travancore Holdings',
      companyCode: 'TH',
      badgeVariant: 'primary',
      category: 'Accounting / Finance',
      location: 'Kottayam, Kerala',
      postedText: '8 days ago',
      postedHoursAgo: 192,
      salaryText: '₹35k - ₹50k',
      salaryMin: 35000,
      salaryMax: 50000,
      jobType: 'fullTime',
      jobTypeLabel: 'Full Time',
      privacyLabel: 'Private',
      isUrgent: false,
      experience: 'threeYears',
      tags: ['Administrative'],
      bookmarked: false
    },
    {
      id: 9,
      title: 'Frontend React Developer',
      company: 'Technopark Labs',
      companyCode: 'TL',
      badgeVariant: 'info',
      category: 'Development & IT',
      location: 'Trivandrum, Kerala',
      postedText: '18 hours ago',
      postedHoursAgo: 18,
      salaryText: '₹48k - ₹72k',
      salaryMin: 48000,
      salaryMax: 72000,
      jobType: 'fullTime',
      jobTypeLabel: 'Full Time',
      privacyLabel: 'Public',
      isUrgent: true,
      experience: 'twoYears',
      tags: ['React', 'App'],
      bookmarked: false
    },
    {
      id: 10,
      title: 'Patient Care Coordinator',
      company: 'Aster Care',
      companyCode: 'AC',
      badgeVariant: 'success',
      category: 'Healthcare',
      location: 'Kollam, Kerala',
      postedText: '12 days ago',
      postedHoursAgo: 288,
      salaryText: '₹24k - ₹34k',
      salaryMin: 24000,
      salaryMax: 34000,
      jobType: 'partTime',
      jobTypeLabel: 'Part Time',
      privacyLabel: 'Public',
      isUrgent: false,
      experience: 'oneYear',
      tags: ['Administrative'],
      bookmarked: false
    },
    {
      id: 11,
      title: 'WordPress & UI Support Specialist',
      company: 'Infopark Studio',
      companyCode: 'IS',
      badgeVariant: 'warning',
      category: 'Design & Creative',
      location: 'Kochi, Kerala',
      postedText: '20 days ago',
      postedHoursAgo: 480,
      salaryText: '₹30k - ₹42k',
      salaryMin: 30000,
      salaryMax: 42000,
      jobType: 'freelance',
      jobTypeLabel: 'Freelance',
      privacyLabel: 'Private',
      isUrgent: false,
      experience: 'oneYear',
      tags: ['Wordpress', 'Design'],
      bookmarked: false
    }
  ];

  private querySub?: Subscription;

  constructor(private route: ActivatedRoute, private authDialog: AuthDialogService) {}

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
  }

  ngOnDestroy(): void {
    this.querySub?.unsubscribe();
  }

  get activeJobTypes(): JobTypeKey[] {
    return (Object.keys(this.jobTypes) as JobTypeKey[]).filter((k) => this.jobTypes[k]);
  }

  get activeExperiences(): ExperienceKey[] {
    return (Object.keys(this.experienceLevels) as ExperienceKey[]).filter((k) => this.experienceLevels[k]);
  }

  get filteredJobs(): JobListingItem[] {
    const kw = this.keyword.trim().toLowerCase();
    const loc = this.location.trim().toLowerCase();
    const selectedTypes = this.activeJobTypes;
    const selectedExp = this.activeExperiences;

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

      if (selectedTypes.length > 0 && !selectedTypes.includes(job.jobType)) {
        return false;
      }

      if (!this.matchesDatePosted(job.postedHoursAgo)) {
        return false;
      }

      if (selectedExp.length > 0 && !selectedExp.includes(job.experience)) {
        return false;
      }

      if (job.salaryMin > this.salaryMaxFilter) {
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
    this.jobTypes = {
      freelance: false,
      fullTime: false,
      internship: false,
      partTime: false,
      temporary: false
    };
    this.selectedDatePosted = 'all';
    this.experienceLevels = {
      fresh: false,
      oneYear: false,
      twoYears: false,
      threeYears: false,
      fourYears: false,
      fivePlus: false
    };
    this.salaryMaxFilter = 120000;
    this.selectedTag = '';
    this.sortBy = 'newest';
    this.currentPage = 1;
  }

  private matchesDatePosted(hoursAgo: number): boolean {
    switch (this.selectedDatePosted) {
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
}
