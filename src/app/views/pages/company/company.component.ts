import { Component, OnDestroy, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

export interface CompanyOpenJob {
  id: number;
  title: string;
  company: string;
  location: string;
  postedText: string;
  salaryText: string;
  jobTypeLabel: string;
  isUrgent?: boolean;
  bookmarked: boolean;
}

export interface CompanyGalleryItem {
  title: string;
  subtitle: string;
  icon: string;
  tone: 'blue' | 'slate' | 'amber' | 'emerald';
}

export interface CompanyProfileData {
  id: number;
  name: string;
  code: string;
  badgeVariant: 'primary' | 'dark' | 'danger' | 'success' | 'warning' | 'info';
  location: string;
  industry: string;
  phone: string;
  email: string;
  companySize: string;
  foundedYear: string;
  website: string;
  bookmarked: boolean;
  aboutIntro: string[];
  aboutDetails: string[];
  mapEmbedUrl: string;
  openJobs: CompanyOpenJob[];
}

@Component({
  selector: 'app-company',
  templateUrl: './company.component.html',
  styleUrl: './company.component.scss'
})
export class CompanyComponent implements OnInit, OnDestroy {
  company: CompanyProfileData;
  safeMapUrl: SafeResourceUrl;

  readonly galleryItems: CompanyGalleryItem[] = [
    { title: 'Collaborative Workspace', subtitle: 'Kochi Studio', icon: 'la la-laptop', tone: 'blue' },
    { title: 'Design & Product Hub', subtitle: 'Open Floor', icon: 'la la-users', tone: 'slate' },
    { title: 'Innovation Lounge', subtitle: 'Team Meetups', icon: 'la la-lightbulb', tone: 'amber' },
    { title: 'Engineering Pods', subtitle: 'Hybrid Setup', icon: 'la la-code', tone: 'emerald' }
  ];

  private readonly companyCatalog: CompanyProfileData[] = [
    {
      id: 1,
      name: 'Segment',
      code: 'SG',
      badgeVariant: 'primary',
      location: 'Kochi, Kerala',
      industry: 'Development & IT',
      phone: '+91 484 234 5678',
      email: 'careers@segment.in',
      companySize: '201-500',
      foundedYear: '2016',
      website: 'www.segmentlabs.in',
      bookmarked: false,
      aboutIntro: [
        'Segment Labs is a product engineering and customer data platform helping growing digital businesses across India unify analytics, mobile SDKs, and real-time event pipelines.',
        'Founded in 2016, our Kochi engineering hub brings together Android architects, cloud engineers, and product designers to build reliable developer tooling and consumer experiences.'
      ],
      aboutDetails: [
        'We believe in small autonomous squads, clear ownership, and continuous learning through weekly architecture reviews and mentorship.',
        'Our teams work in a flexible hybrid model with modern office facilities in Infopark, Kochi.'
      ],
      mapEmbedUrl:
        'https://www.openstreetmap.org/export/embed.html?bbox=76.2200%2C9.9300%2C76.3400%2C10.0300&layer=mapnik',
      openJobs: [
        {
          id: 1,
          title: 'Software Engineer (Android), Libraries',
          company: 'Segment',
          location: 'Kochi, Kerala',
          postedText: '11 hours ago',
          salaryText: '₹45k - ₹65k',
          jobTypeLabel: 'Full Time',
          isUrgent: true,
          bookmarked: false
        },
        {
          id: 1,
          title: 'Senior Full Stack Engineer, Creator Success',
          company: 'Segment',
          location: 'Kochi, Kerala',
          postedText: '1 day ago',
          salaryText: '₹70k - ₹110k',
          jobTypeLabel: 'Full Time',
          isUrgent: true,
          bookmarked: false
        },
        {
          id: 1,
          title: 'Frontend React Developer',
          company: 'Segment',
          location: 'Trivandrum, Kerala',
          postedText: '18 hours ago',
          salaryText: '₹48k - ₹72k',
          jobTypeLabel: 'Part Time',
          bookmarked: false
        }
      ]
    },
    {
      id: 2,
      name: 'Catalyst',
      code: 'CT',
      badgeVariant: 'dark',
      location: 'Trivandrum, Kerala',
      industry: 'Talent & Staffing',
      phone: '+91 471 255 8890',
      email: 'jobs@catalysthr.in',
      companySize: '51-200',
      foundedYear: '2019',
      website: 'www.catalysthr.in',
      bookmarked: false,
      aboutIntro: [
        'Catalyst partners with high-growth startups and established enterprises across Kerala to connect skilled local talent with meaningful careers.',
        'Our talent operations team focuses on transparent communication, fast interview turnarounds, and candidate-first hiring.'
      ],
      aboutDetails: [
        'We operate across Technopark Trivandrum and Kochi, supporting technical, operations, and customer success hiring.',
        'Join our growing recruitment and people-operations team to shape local hiring experiences.'
      ],
      mapEmbedUrl:
        'https://www.openstreetmap.org/export/embed.html?bbox=76.8800%2C8.4800%2C76.9900%2C8.5800&layer=mapnik',
      openJobs: [
        {
          id: 2,
          title: 'Recruiting Coordinator',
          company: 'Catalyst',
          location: 'Trivandrum, Kerala',
          postedText: '6 hours ago',
          salaryText: '₹28k - ₹38k',
          jobTypeLabel: 'Freelance',
          isUrgent: true,
          bookmarked: false
        },
        {
          id: 2,
          title: 'Talent Acquisition Specialist',
          company: 'Catalyst',
          location: 'Kochi, Kerala',
          postedText: '2 days ago',
          salaryText: '₹35k - ₹48k',
          jobTypeLabel: 'Full Time',
          bookmarked: false
        }
      ]
    },
    {
      id: 3,
      name: 'InVision',
      code: 'IN',
      badgeVariant: 'danger',
      location: 'Kozhikode, Kerala',
      industry: 'Accounting / Finance',
      phone: '123 456 7890',
      email: 'info@invision.com',
      companySize: '501-1,000',
      foundedYear: '2011',
      website: 'www.invisionapp.com',
      bookmarked: false,
      aboutIntro: [
        'InVision is a digital product design and financial technology studio building collaborative interfaces, design systems, and enterprise workflow platforms.',
        'Founded in 2011, our multidisciplinary product teams combine UX research, frontend engineering, and data visualization to deliver seamless web and mobile products.'
      ],
      aboutDetails: [
        'Our studio fosters a design-led culture where engineers and designers iterate together from discovery through production launch.',
        'With hubs in Kozhikode and Kochi, we offer flexible work arrangements, learning stipends, and collaborative team spaces.'
      ],
      mapEmbedUrl:
        'https://www.openstreetmap.org/export/embed.html?bbox=75.7400%2C11.2100%2C75.8400%2C11.3100&layer=mapnik',
      openJobs: [
        {
          id: 3,
          title: 'Senior Full Stack Engineer, Creator Success',
          company: 'InVision',
          location: 'Kozhikode, Kerala',
          postedText: '11 hours ago',
          salaryText: '₹55k - ₹80k',
          jobTypeLabel: 'Full Time',
          isUrgent: true,
          bookmarked: false
        },
        {
          id: 3,
          title: 'Web Developer',
          company: 'InVision',
          location: 'Kozhikode, Kerala',
          postedText: '11 hours ago',
          salaryText: '₹35k - ₹45k',
          jobTypeLabel: 'Part Time',
          isUrgent: true,
          bookmarked: false
        },
        {
          id: 3,
          title: 'Sr. Full Stack Engineer',
          company: 'InVision',
          location: 'Kochi, Kerala',
          postedText: '11 hours ago',
          salaryText: '₹60k - ₹90k',
          jobTypeLabel: 'Part Time',
          bookmarked: false
        }
      ]
    }
  ];

  private routeSub?: Subscription;

  constructor(private route: ActivatedRoute, private sanitizer: DomSanitizer) {
    this.company = { ...this.companyCatalog[2] };
    this.safeMapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.company.mapEmbedUrl);
  }

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const idParam = Number(params.get('id'));
      const matched = this.companyCatalog.find((item) => item.id === idParam);
      this.company = matched ? { ...matched } : { ...this.companyCatalog[2] };
      this.safeMapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.company.mapEmbedUrl);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  toggleCompanyBookmark(): void {
    this.company.bookmarked = !this.company.bookmarked;
  }

  toggleJobBookmark(job: CompanyOpenJob): void {
    job.bookmarked = !job.bookmarked;
  }
}
