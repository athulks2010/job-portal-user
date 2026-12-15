import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, mergeMap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { QueryParamsModel } from '../../_base/crud';
import { apiUrl } from '../../_config/api.config';

const BASE_URL = environment.apiUrl;

const BADGE_VARIANTS = ['primary', 'dark', 'warning', 'success', 'danger', 'info'] as const;

export type JobBadgeVariant = (typeof BADGE_VARIANTS)[number];
export type JobTypeKey = 'freelance' | 'fullTime' | 'internship' | 'partTime' | 'temporary';
export type ExperienceKey = 'fresh' | 'oneYear' | 'twoYears' | 'threeYears' | 'fourYears' | 'fivePlus';

export interface JobListingItem {
  id: string;
  title: string;
  company: string;
  companyCode: string;
  badgeVariant: JobBadgeVariant;
  category: string;
  location: string;
  postedText: string;
  postedHoursAgo: number;
  salaryText: string;
  salaryMin: number;
  salaryMax: number;
  jobType: JobTypeKey;
  jobTypeLabel: string;
  privacyLabel?: string;
  statusLabel?: string;
  isUrgent?: boolean;
  experience: ExperienceKey;
  experienceLabel: string;
  tags: string[];
  bookmarked: boolean;
}

export interface RelatedJobItem {
  id: string;
  title: string;
  company: string;
  companyCode: string;
  badgeVariant: JobBadgeVariant;
  location: string;
  postedText: string;
  salaryText: string;
  jobTypeLabel: string;
  privacyLabel?: string;
  isUrgent?: boolean;
  bookmarked: boolean;
}

export interface JobDetailData {
  id: string;
  title: string;
  company: string;
  companyCode: string;
  badgeVariant: JobBadgeVariant;
  category: string;
  location: string;
  postedText: string;
  expirationDate: string;
  jobTitleShort: string;
  hoursPerWeek: string;
  hourlyRate: string;
  salaryText: string;
  jobTypeLabel: string;
  privacyLabel: string;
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

export interface PublicJobsResult {
  items: any[];
  totalCount: number;
}

@Injectable({
  providedIn: 'root',
})
export class JobsService {
  constructor(private http: HttpClient) { }

  getPublicJobs(): Observable<PublicJobsResult> {
    return this.http.get<any>(BASE_URL + apiUrl.jobBrowse).pipe(
      map((res) => {
        const code = res?.response?.code;
        if (code === 200 || code === 204) {
          return {
            items: res.data?.items || [],
            totalCount: res.data?.totalCount || 0,
          };
        }
        throw new Error(res?.response?.message || 'Could not load jobs');
      })
    );
  }

  getPublicJob(id: string): Observable<any> {
    return this.http
      .get<any>(BASE_URL + apiUrl.jobBrowseSingle + '?_id=' + encodeURIComponent(id))
      .pipe(
        map((res) => {
          if (res?.response?.code === 200 && res.data && res.data._id) {
            return res.data;
          }
          throw new Error(res?.response?.message || 'Job not found');
        })
      );
  }

  getAllJobs(queryParams: QueryParamsModel): Observable<{ items: any[]; totalCount: number }> {
    return this.http
      .get<any>(
        BASE_URL +
        apiUrl.getAllJobs +
        '?pageSize=' +
        queryParams.pageSize +
        '&pageNumber=' +
        queryParams.pageNumber +
        '&sortField=' +
        queryParams.sortField +
        '&sortOrder=' +
        queryParams.sortOrder +
        '&searchText=' +
        encodeURIComponent(queryParams.searchText || '') +
        (queryParams.filter || '')
      )
      .pipe(
        mergeMap((res) => {
          if (res?.response?.code === 200) {
            return of({
              items: res.data?.items || [],
              totalCount: res.data?.totalCount || 0,
            });
          }
          return of({ items: [], totalCount: 0 });
        })
      );
  }

  getJob(_id: string): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.jobSingle + '?_id=' + encodeURIComponent(_id));
  }

  createJob(data: any): Observable<any> {
    return this.http.post<any>(BASE_URL + apiUrl.jobCreate, data);
  }

  updateJob(data: any): Observable<any> {
    return this.http.put<any>(BASE_URL + apiUrl.jobUpdate, data);
  }

  deleteJob(_id: string, isDelete: boolean = true): Observable<any> {
    return this.http.delete<any>(
      BASE_URL + apiUrl.jobDelete + '?_id=' + encodeURIComponent(_id) + '&isDelete=' + isDelete
    );
  }

  updateJobStatus(data: { _id: string; status: string }): Observable<any> {
    return this.http.put<any>(BASE_URL + apiUrl.jobStatusUpdate, data);
  }
}

export function toJobListing(job: any, index = 0): JobListingItem {
  const company = text(job?.companyName, 'Company');
  const employment = mapEmployment(job?.employmentType);
  const skills = skillNames(job);
  const salary = salaryRange(job);

  return {
    id: String(job?._id || ''),
    title: text(job?.title, 'Untitled job'),
    company,
    companyCode: initials(company),
    badgeVariant: BADGE_VARIANTS[index % BADGE_VARIANTS.length],
    category: text(job?.categoryName || job?.jobRoleName, 'General'),
    location: locationLabel(job),
    postedText: postedLabel(job?.createdAt),
    postedHoursAgo: hoursSince(job?.createdAt),
    salaryText: salary.text,
    salaryMin: salary.min,
    salaryMax: salary.max,
    jobType: employment.key,
    jobTypeLabel: employment.label,
    privacyLabel: text(job?.workMode, ''),
    statusLabel: text(job?.status, ''),
    isUrgent: Boolean(job?.isFeatured),
    experience: experienceKey(job),
    experienceLabel: experienceLabel(job),
    tags: skills,
    bookmarked: false,
  };
}

export function toRelatedJob(job: any, index = 0): RelatedJobItem {
  const listing = toJobListing(job, index);
  return {
    id: listing.id,
    title: listing.title,
    company: listing.company,
    companyCode: listing.companyCode,
    badgeVariant: listing.badgeVariant,
    location: listing.location,
    postedText: listing.postedText,
    salaryText: listing.salaryText,
    jobTypeLabel: listing.jobTypeLabel,
    privacyLabel: listing.privacyLabel,
    isUrgent: listing.isUrgent,
    bookmarked: false,
  };
}

export function toJobDetail(job: any, index = 0): JobDetailData {
  const listing = toJobListing(job, index);
  const skills = skillNames(job);
  const experienceLine = experienceLabel(job);
  const qualification = [job?.qualificationName, job?.specializationName].filter(Boolean).join(' · ');
  const skillsAndExperience = [
    experienceLine,
    qualification,
    ...skills.map((name) => name),
  ].filter(Boolean);

  return {
    id: listing.id,
    title: listing.title,
    company: listing.company,
    companyCode: listing.companyCode,
    badgeVariant: listing.badgeVariant,
    category: listing.category,
    location: listing.location,
    postedText: listing.postedText,
    expirationDate: formatDate(job?.expiresAt),
    jobTitleShort: text(job?.jobRoleName, listing.title),
    hoursPerWeek: text(job?.workMode, '—'),
    hourlyRate: '—',
    salaryText: listing.salaryText,
    jobTypeLabel: listing.jobTypeLabel,
    privacyLabel: listing.privacyLabel || listing.statusLabel || '—',
    isUrgent: Boolean(job?.isFeatured),
    bookmarked: false,
    applied: false,
    description: text(job?.jobDescription, 'No description provided.'),
    responsibilities: [],
    skillsAndExperience,
    skills,
    industry: listing.category,
    companySize: '—',
    foundedYear: '—',
    phone: '—',
    email: '—',
    website: '—',
    mapEmbedUrl: mapEmbedUrl(job, listing.location),
  };
}

function text(value: any, fallback: string): string {
  const raw = value == null ? '' : String(value).trim();
  return raw || fallback;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }
  return (name.trim().slice(0, 2) || 'JB').toUpperCase();
}

function locationLabel(job: any): string {
  const locations = Array.isArray(job?.locations) ? job.locations : [];
  const loc = locations.find((item: any) => item?.isPrimary) || locations[0];
  if (!loc) {
    return 'Location not specified';
  }
  const place = text(loc.localityName || loc.locationName, '');
  const city = text(loc.cityName, '');
  if (place && city && place.toLowerCase() !== city.toLowerCase()) {
    return `${place}, ${city}`;
  }
  return city || place || 'Location not specified';
}

function skillNames(job: any): string[] {
  const skills = Array.isArray(job?.skills) ? job.skills : [];
  const names = skills
    .map((skill: any) => (skill?.skillName || '').trim())
    .filter(Boolean);
  return Array.from(new Set(names));
}

function mapEmployment(value: any): { key: JobTypeKey; label: string } {
  const raw = String(value || '').trim();
  const normalized = raw.toLowerCase().replace(/[\s_-]/g, '');
  if (!raw) {
    return { key: 'fullTime', label: '' };
  }
  if (normalized.includes('intern')) {
    return { key: 'internship', label: raw };
  }
  if (normalized.includes('part')) {
    return { key: 'partTime', label: raw };
  }
  if (normalized.includes('temp') || normalized.includes('contract')) {
    return { key: 'temporary', label: raw };
  }
  if (normalized.includes('free')) {
    return { key: 'freelance', label: raw };
  }
  if (normalized.includes('full')) {
    return { key: 'fullTime', label: raw };
  }
  return { key: 'fullTime', label: raw };
}

function experienceKey(job: any): ExperienceKey {
  if (job?.isFresher) {
    return 'fresh';
  }
  const years = Number(job?.minExperienceYears || 0);
  if (years >= 5) return 'fivePlus';
  if (years >= 4) return 'fourYears';
  if (years >= 3) return 'threeYears';
  if (years >= 2) return 'twoYears';
  if (years >= 1) return 'oneYear';
  return 'fresh';
}

function experienceLabel(job: any): string {
  const min = Number(job?.minExperienceYears || 0);
  const max = Number(job?.maxExperienceYears || 0);
  if (job?.isFresher || (min === 0 && max === 0)) {
    return 'Fresher';
  }
  if (min && max && max !== min) {
    return `${min}-${max} years`;
  }
  if (min) {
    return `${min}+ years`;
  }
  if (max) {
    return `Up to ${max} years`;
  }
  return '';
}

function salaryRange(job: any): { text: string; min: number; max: number } {
  const disclosed = job?.isSalaryDisclosed !== false;
  const min = numberOrNull(job?.salaryMin);
  const max = numberOrNull(job?.salaryMax);
  if (!disclosed || (min == null && max == null)) {
    return { text: 'Not disclosed', min: 0, max: 0 };
  }
  if (min != null && max != null) {
    return { text: `${formatInr(min)} - ${formatInr(max)}`, min, max };
  }
  const single = (min ?? max) as number;
  return { text: formatInr(single), min: single, max: single };
}

function numberOrNull(value: any): number | null {
  if (value == null || value === '') {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function formatInr(amount: number): string {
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

function hoursSince(value: any): number {
  const time = value ? new Date(value).getTime() : NaN;
  if (!Number.isFinite(time)) {
    return 0;
  }
  return Math.max(0, Math.round((Date.now() - time) / 36e5));
}

function postedLabel(value: any): string {
  const hours = hoursSince(value);
  if (!value) {
    return 'Recently';
  }
  if (hours < 1) {
    return 'Just now';
  }
  if (hours < 24) {
    return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  }
  const days = Math.round(hours / 24);
  if (days < 30) {
    return `${days} day${days === 1 ? '' : 's'} ago`;
  }
  const months = Math.max(1, Math.round(days / 30));
  return `${months} month${months === 1 ? '' : 's'} ago`;
}

function formatDate(value: any): string {
  const time = value ? new Date(value) : null;
  if (!time || Number.isNaN(time.getTime())) {
    return '—';
  }
  return time.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function mapEmbedUrl(job: any, location: string): string {
  const locations = Array.isArray(job?.locations) ? job.locations : [];
  const loc = locations.find((item: any) => item?.isPrimary) || locations[0];
  const coords = loc?.location?.coordinates;
  if (Array.isArray(coords) && coords.length === 2 && coords.every((n: any) => Number.isFinite(Number(n)))) {
    const lat = Number(coords[1]);
    const lng = Number(coords[0]);
    return `https://maps.google.com/maps?q=${lat},${lng}&z=13&output=embed`;
  }
  const query = location && location !== 'Location not specified' ? location : 'Kerala, India';
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=11&output=embed`;
}
