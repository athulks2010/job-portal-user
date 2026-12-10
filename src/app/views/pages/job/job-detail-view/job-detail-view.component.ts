import { Component, OnDestroy, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

export interface RelatedJobItem {
  id: number;
  title: string;
  company: string;
  companyCode: string;
  badgeVariant: 'primary' | 'dark' | 'warning' | 'success' | 'danger' | 'info';
  location: string;
  postedText: string;
  salaryText: string;
  jobTypeLabel: string;
  privacyLabel?: 'Private' | 'Public';
  isUrgent?: boolean;
  bookmarked: boolean;
}

export interface JobDetailData {
  id: number;
  title: string;
  company: string;
  companyCode: string;
  badgeVariant: 'primary' | 'dark' | 'warning' | 'success' | 'danger' | 'info';
  category: string;
  location: string;
  postedText: string;
  expirationDate: string;
  jobTitleShort: string;
  hoursPerWeek: string;
  hourlyRate: string;
  salaryText: string;
  jobTypeLabel: string;
  privacyLabel: 'Private' | 'Public';
  isUrgent: boolean;
  bookmarked: boolean;
  applied: boolean;
  description: string;
  responsibilities: string[];
  skillsAndExperience: string[];
  skills: string[];
  industry: string;
  companySize: string;
  foundedYear: string;
  phone: string;
  email: string;
  website: string;
  mapEmbedUrl: string;
}

@Component({
  selector: 'app-job-detail-view',
  templateUrl: './job-detail-view.component.html',
  styleUrl: './job-detail-view.component.scss'
})
export class JobDetailViewComponent implements OnInit, OnDestroy {
  job: JobDetailData;
  safeMapUrl: SafeResourceUrl;

  private readonly jobCatalog: JobDetailData[] = [
    {
      id: 1,
      title: 'Software Engineer (Android), Libraries',
      company: 'Segment',
      companyCode: 'SG',
      badgeVariant: 'primary',
      category: 'Development & IT',
      location: 'Kochi, Kerala',
      postedText: '11 hours ago',
      expirationDate: 'April 06, 2027',
      jobTitleShort: 'Android Engineer',
      hoursPerWeek: '45h / week',
      hourlyRate: '₹450 - ₹700 / hour',
      salaryText: '₹45k - ₹65k',
      jobTypeLabel: 'Full Time',
      privacyLabel: 'Private',
      isUrgent: true,
      bookmarked: false,
      applied: false,
      description:
        'As an Android Libraries Engineer, you will work within a Product Delivery Team alongside mobile architects, backend engineers, and product designers. You will build reliable SDKs and clean user-facing modules that power local business and job-seeker workflows across Kerala.',
      responsibilities: [
        'Be involved in every step of the mobile product cycle from architecture discovery to release and QA testing.',
        'Collaborate with product managers and backend teams to design resilient Kotlin & Android APIs.',
        'Maintain high code quality with unit tests, clear documentation, and predictable semantic releases.',
        'Accurately estimate engineering tasks during sprint planning sessions.',
        'Contribute to architecture reviews, developer tooling, and performance profiling across low-end Android devices.',
        'Ensure engineering choices are data-led by instrumenting crash-free metrics and latency benchmarks.'
      ],
      skillsAndExperience: [
        'You have at least 2+ years of experience building production Android apps or libraries in Kotlin/Java.',
        'You have hands-on experience with Jetpack Compose, Coroutines, and modern Android architecture components.',
        'You have experience working in an agile environment with two-week sprints.',
        'You are familiar with Git, CI/CD pipelines, and REST/GraphQL APIs.'
      ],
      skills: ['android', 'kotlin', 'app', 'react', 'wordpress', 'design'],
      industry: 'Software',
      companySize: '201-500',
      foundedYear: '2016',
      phone: '+91 484 234 5678',
      email: 'careers@segment.in',
      website: 'www.segmentlabs.in',
      mapEmbedUrl:
        'https://www.openstreetmap.org/export/embed.html?bbox=76.2200%2C9.9300%2C76.3400%2C10.0300&layer=mapnik'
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
      expirationDate: 'April 18, 2027',
      jobTitleShort: 'Coordinator',
      hoursPerWeek: '40h / week',
      hourlyRate: '₹280 - ₹400 / hour',
      salaryText: '₹28k - ₹38k',
      jobTypeLabel: 'Freelance',
      privacyLabel: 'Private',
      isUrgent: true,
      bookmarked: false,
      applied: false,
      description:
        'As a Recruiting Coordinator, you will partner closely with hiring managers and talent specialists to deliver a smooth, responsive candidate experience from initial screening to final offer.',
      responsibilities: [
        'Coordinate multi-round interviews across engineering, design, and operations teams.',
        'Maintain accurate candidate pipelines and status updates in our applicant tracking system.',
        'Communicate clearly with applicants regarding schedules, assessments, and feedback.',
        'Support local campus drives and regional hiring events across Kerala.'
      ],
      skillsAndExperience: [
        '1+ year of experience in HR operations, talent coordination, or customer support.',
        'Strong written and spoken communication skills in English and Malayalam.',
        'High attention to detail and comfort managing fast-moving schedules.'
      ],
      skills: ['administrative', 'hr', 'communication', 'operations'],
      industry: 'Talent & Staffing',
      companySize: '51-200',
      foundedYear: '2019',
      phone: '+91 471 255 8890',
      email: 'jobs@catalysthr.in',
      website: 'www.catalysthr.in',
      mapEmbedUrl:
        'https://www.openstreetmap.org/export/embed.html?bbox=76.8800%2C8.4800%2C76.9900%2C8.5800&layer=mapnik'
    },
    {
      id: 3,
      title: 'Product Designer / UI Designer',
      company: 'InVision',
      companyCode: 'IN',
      badgeVariant: 'danger',
      category: 'Design & Creative',
      location: 'Kozhikode, Kerala',
      postedText: '2 days ago',
      expirationDate: 'April 06, 2027',
      jobTitleShort: 'Designer',
      hoursPerWeek: '50h / week',
      hourlyRate: '₹400 - ₹650 / hour',
      salaryText: '₹55k - ₹80k',
      jobTypeLabel: 'Part Time',
      privacyLabel: 'Private',
      isUrgent: true,
      bookmarked: false,
      applied: false,
      description:
        'As a Product Designer, you will work within a Product Delivery Team fused with UX, engineering, product and data talent. You will help the team design beautiful interfaces that solve business challenges for our clients.',
      responsibilities: [
        'Be involved in every step of the product design cycle from discovery to developer handoff and user acceptance testing.',
        'Work with BAs, product managers and tech teams to lead the Product Design.',
        'Maintain quality of the design process and ensure that when designs are translated into code they accurately reflect the design specifications.',
        'Accurately estimate design tickets during planning sessions.',
        'Contribute to sketching sessions involving non-designers, and create, iterate and maintain UI deliverables including Figma files, style guides, and prototypes.',
        'Ensure design choices are data-led by identifying assumptions to test each sprint and planning usability test sessions.',
        'Design pixel-perfect responsive UIs and adopt common interface patterns for consistent UX.',
        'Present your work to the wider business at Show & Tell sessions.'
      ],
      skillsAndExperience: [
        'You have at least 3 years of experience working as a Product Designer.',
        'You have experience using Figma, Sketch, and prototyping tools.',
        'You have previous experience working in an agile environment with two-week sprints.',
        'You are familiar using Jira and Confluence in your workflow.'
      ],
      skills: ['app', 'administrative', 'android', 'wordpress', 'design', 'react'],
      industry: 'Software',
      companySize: '501-1,000',
      foundedYear: '2011',
      phone: '+91 495 276 4321',
      email: 'info@invisionstudio.in',
      website: 'www.invisionapp.com',
      mapEmbedUrl:
        'https://www.openstreetmap.org/export/embed.html?bbox=75.7400%2C11.2100%2C75.8400%2C11.3100&layer=mapnik'
    }
  ];

  readonly relatedJobs: RelatedJobItem[] = [
    {
      id: 1,
      title: 'Software Engineer (Android), Libraries',
      company: 'Segment',
      companyCode: 'SG',
      badgeVariant: 'primary',
      location: 'Kochi, Kerala',
      postedText: '11 hours ago',
      salaryText: '₹45k - ₹65k',
      jobTypeLabel: 'Full Time',
      privacyLabel: 'Private',
      isUrgent: true,
      bookmarked: false
    },
    {
      id: 2,
      title: 'Recruiting Coordinator',
      company: 'Catalyst',
      companyCode: 'CT',
      badgeVariant: 'dark',
      location: 'Trivandrum, Kerala',
      postedText: '6 hours ago',
      salaryText: '₹28k - ₹38k',
      jobTypeLabel: 'Freelance',
      privacyLabel: 'Private',
      isUrgent: true,
      bookmarked: false
    },
    {
      id: 3,
      title: 'Product Manager, Studio',
      company: 'InVision',
      companyCode: 'IN',
      badgeVariant: 'danger',
      location: 'Kozhikode, Kerala',
      postedText: '2 days ago',
      salaryText: '₹55k - ₹80k',
      jobTypeLabel: 'Part Time',
      privacyLabel: 'Private',
      isUrgent: true,
      bookmarked: false
    }
  ];

  private routeSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private sanitizer: DomSanitizer
  ) {
    this.job = { ...this.jobCatalog[2] };
    this.safeMapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.job.mapEmbedUrl);
  }

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const idParam = Number(params.get('id'));
      const matched = this.jobCatalog.find((item) => item.id === idParam);
      this.job = matched ? { ...matched } : { ...this.jobCatalog[2] };
      this.safeMapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.job.mapEmbedUrl);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  toggleBookmark(): void {
    this.job.bookmarked = !this.job.bookmarked;
  }

  toggleRelatedBookmark(item: RelatedJobItem): void {
    item.bookmarked = !item.bookmarked;
  }

  applyForJob(): void {
    this.job.applied = true;
  }
}
