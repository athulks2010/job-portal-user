import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthDialogService } from '../../../core/auth';

export interface PortalCategory {
  name: string;
  icon: string;
  positionsText: string;
}

export interface PortalJob {
  id: string;
  title: string;
  company: string;
  companyInitials: string;
  logoColor: string;
  location: string;
  postedAgo: string;
  salary: string;
  type: string;
  privacy: string;
  urgency: string;
  category: string;
  bookmarked?: boolean;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  searchKeyword = '';
  searchLocation = '';
  selectedCategory = '';
  isLoggedIn = false;
  heroImgError = false;
  mouseX = 0;
  mouseY = 0;

  popularSearches: string[] = ['Designer', 'Developer', 'Web', 'IOS', 'PHP', 'Senior', 'Engineer'];

  categories: PortalCategory[] = [
    { name: 'Accounting / Finance', icon: 'flaticon-money-1', positionsText: '(2 open positions)' },
    { name: 'Marketing', icon: 'flaticon-promotion', positionsText: '(86 open positions)' },
    { name: 'Design', icon: 'flaticon-vector', positionsText: '(43 open positions)' },
    { name: 'Development', icon: 'flaticon-web-programming', positionsText: '(12 open positions)' },
    { name: 'Human Resource', icon: 'flaticon-headhunting', positionsText: '(55 open positions)' },
    { name: 'Project Management', icon: 'flaticon-rocket-ship', positionsText: '(2 open positions)' },
    { name: 'Customer Service', icon: 'flaticon-support-1', positionsText: '(2 open positions)' },
    { name: 'Health and Care', icon: 'flaticon-first-aid-kit-1', positionsText: '(25 open positions)' },
    { name: 'Automotive Jobs', icon: 'flaticon-car', positionsText: '(92 open positions)' }
  ];

  jobs: PortalJob[] = [
    {
      id: '1',
      title: 'Software Engineer (Android), Libraries',
      company: 'Segment',
      companyInitials: 'S',
      logoColor: '#34A853',
      location: 'Kochi, Kerala',
      postedAgo: '11 hours ago',
      salary: '₹35k - ₹45k',
      type: 'Full Time',
      privacy: 'Private',
      urgency: 'Urgent',
      category: 'Development'
    },
    {
      id: '2',
      title: 'Recruiting Coordinator',
      company: 'Segment',
      companyInitials: 'R',
      logoColor: '#1967D2',
      location: 'Thiruvananthapuram',
      postedAgo: '11 hours ago',
      salary: '₹28k - ₹38k',
      type: 'Full Time',
      privacy: 'Private',
      urgency: 'Urgent',
      category: 'Human Resource'
    },
    {
      id: '3',
      title: 'Product Manager, Studio',
      company: 'InVision',
      companyInitials: 'IN',
      logoColor: '#D93025',
      location: 'Kozhikode, Kerala',
      postedAgo: '11 hours ago',
      salary: '₹40k - ₹55k',
      type: 'Full Time',
      privacy: 'Private',
      urgency: 'Urgent',
      category: 'Project Management'
    },
    {
      id: '4',
      title: 'Senior Product Designer',
      company: 'Upwork',
      companyInitials: 'U',
      logoColor: '#14A800',
      location: 'Kochi, Kerala',
      postedAgo: '11 hours ago',
      salary: '₹35k - ₹45k',
      type: 'Full Time',
      privacy: 'Private',
      urgency: 'Urgent',
      category: 'Design'
    },
    {
      id: '5',
      title: 'Senior Full Stack Engineer, Creator Success',
      company: 'Medium',
      companyInitials: 'M',
      logoColor: '#202124',
      location: 'Thrissur, Kerala',
      postedAgo: '11 hours ago',
      salary: '₹45k - ₹65k',
      type: 'Full Time',
      privacy: 'Private',
      urgency: 'Urgent',
      category: 'Development'
    },
    {
      id: '6',
      title: 'Digital Marketing Specialist',
      company: 'Figma',
      companyInitials: 'F',
      logoColor: '#F9AB00',
      location: 'Kottayam, Kerala',
      postedAgo: '11 hours ago',
      salary: '₹25k - ₹35k',
      type: 'Full Time',
      privacy: 'Private',
      urgency: 'Urgent',
      category: 'Marketing'
    }
  ];

  filteredJobs: PortalJob[] = [];

  testimonials = [
    {
      title: 'Good theme',
      text: 'Without JobHunt i’d be homeless, they found me a job and got me sorted out quickly with everything! Can’t quite… The Mitech team works really hard to ensure high level of quality',
      name: 'Nicole Wells',
      designation: 'Web Developer',
      initials: 'NW'
    },
    {
      title: 'Great quality!',
      text: 'Without JobHunt i’d be homeless, they found me a job and got me sorted out quickly with everything! Can’t quite… The Mitech team works really hard to ensure high level of quality',
      name: 'Gabriel Nolan',
      designation: 'Consultant',
      initials: 'GN'
    },
    {
      title: 'Awesome Design',
      text: 'Without JobHunt i’d be homeless, they found me a job and got me sorted out quickly with everything! Can’t quite… The Mitech team works really hard to ensure high level of quality',
      name: 'Ashley Jenkins',
      designation: 'Designer',
      initials: 'AJ'
    }
  ];

  clients = ['Amazon', 'Airbnb', 'Slack', 'Spotify', 'Figma', 'InVision', 'Stripe'];

  newsArticles = [
    {
      date: 'August 31, 2026',
      comments: '12 Comment',
      title: 'Attract Sales And Profits',
      excerpt: 'A job ravenously while Far much that one rank beheld after outside....'
    },
    {
      date: 'August 31, 2026',
      comments: '12 Comment',
      title: '5 Tips For Your Job Interviews',
      excerpt: 'A job ravenously while Far much that one rank beheld after outside....'
    },
    {
      date: 'August 31, 2026',
      comments: '12 Comment',
      title: 'An Overworked Newspaper Editor',
      excerpt: 'A job ravenously while Far much that one rank beheld after outside....'
    }
  ];

  constructor(private router: Router, private authDialog: AuthDialogService) { }

  ngOnInit(): void {
    this.isLoggedIn = !!localStorage.getItem(environment.accessTokenKey);
    this.filteredJobs = [...this.jobs];
  }

  onSearch(): void {
    const queryParams: any = {};
    if (this.searchKeyword.trim()) {
      queryParams.keyword = this.searchKeyword.trim();
    }
    if (this.searchLocation.trim()) {
      queryParams.location = this.searchLocation.trim();
    }
    this.router.navigate(['/jobs'], { queryParams });
  }

  selectPopular(tag: string): void {
    this.searchKeyword = tag;
    this.onSearch();
  }

  selectCategory(name: string): void {
    this.selectedCategory = this.selectedCategory === name ? '' : name;
    this.filteredJobs = this.selectedCategory
      ? this.jobs.filter(job => job.category === this.selectedCategory)
      : [...this.jobs];
  }

  toggleBookmark(job: PortalJob): void {
    job.bookmarked = !job.bookmarked;
  }

  resetFilters(): void {
    this.searchKeyword = '';
    this.searchLocation = '';
    this.selectedCategory = '';
    this.filteredJobs = [...this.jobs];
  }

  goToAuth(mode: 'login' | 'register' = 'login', role: 'job-seeker' | 'employer' = 'job-seeker'): void {
    this.authDialog.open(mode, role);
  }

  onBannerMouseMove(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    if (!target) {
      return;
    }
    const rect = target.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    this.mouseX = relX * 20;
    this.mouseY = relY * 20;
  }

  onBannerMouseLeave(): void {
    this.mouseX = 0;
    this.mouseY = 0;
  }

  getParallaxTransform(speed: number): string {
    const tx = (this.mouseX * speed).toFixed(2);
    const ty = (this.mouseY * speed).toFixed(2);
    return `translate3d(${tx}px, ${ty}px, 0)`;
  }
}
