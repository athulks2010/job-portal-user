import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../_config/api.config';

const BASE_URL = environment.apiUrl;

export type ProfileSection = 'basic' | 'education' | 'skills' | 'experience';

export interface EducationRow {
  qualification: string;
  institutionName: string;
  universityOrBoard: string;
  startYear: string;
  endYear: string;
  markType: string;
  markValue: string;
  isCurrentlyStudying: boolean;
  specialization: string;
}

export interface ExperienceRow {
  companyName: string;
  jobTitle: string;
  employmentType: string;
  department: string;
  jobLocation: string;
  startDate: string;
  endDate: string;
  isCurrentlyWorking: boolean;
  responsibilities: string;
  salary: string;
}

export interface JobseekerProfile {
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  headline: string;
  summary: string;
  skills: string[];
  education: EducationRow[];
  experience: ExperienceRow[];
  addressLine1: string;
  addressLine2: string;
  addressLocation: string;
  addressZip: string;
  addressRecord: Record<string, any> | null;
  currentLocationId: string;
  preferredLocationIds: string[];
  preferredJobTypes: string[];
  expectedSalary: string;
  resumeIds: string[];
  profileId: string;
}

export interface CityOption {
  id: string;
  name: string;
}

export interface CountryOption {
  id: string;
  name: string;
  phoneCode: string;
}

export interface SkillOption {
  id: string;
  name: string;
  roleId: string;
  roleName: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  constructor(private http: HttpClient) {}

  getMine(): Observable<JobseekerProfile> {
    return this.http.get<any>(BASE_URL + apiUrl.profileMe).pipe(
      map((res) => {
        const code = res?.response?.code;
        if (code === 200 && res?.data) {
          return toProfile(res.data);
        }
        throw new Error(res?.response?.message || 'Could not load profile');
      })
    );
  }

  update(profile: JobseekerProfile, section: ProfileSection): Observable<JobseekerProfile> {
    return this.http.put<any>(BASE_URL + apiUrl.profileUpdate, toUpdateBody(profile, section)).pipe(
      map((res) => {
        const code = res?.response?.code;
        if ((code === 200 || code === 202) && res?.data) {
          return toProfile(res.data);
        }
        throw new Error(res?.response?.message || 'Could not save profile');
      })
    );
  }

  uploadProfilePhoto(file: File): Observable<{ id: string; url: string }> {
    const form = new FormData();
    form.append('file', file);
    form.append('folderName', 'jobseeker/profile');
    return this.http.post<any>(BASE_URL + apiUrl.uploadFile, form).pipe(
      map((res) => {
        const code = res?.response?.code;
        const id = res?.data?._id;
        if ((code === 200 || code === 201) && id) {
          return {
            id: String(id),
            url: String(res?.data?.url || ''),
          };
        }
        throw new Error(res?.response?.message || 'Could not upload profile photo');
      })
    );
  }

  profilePhotoUrl(fileUploadId: string): Observable<string> {
    return this.http
      .get<any>(BASE_URL + apiUrl.getUploadedFile + '?fileUploadId=' + encodeURIComponent(fileUploadId))
      .pipe(
        map((res) => {
          const code = res?.response?.code;
          if ((code === 200 || code === 201) && res?.data?.url) {
            return String(res.data.url);
          }
          throw new Error(res?.response?.message || 'Could not load profile photo');
        })
      );
  }

  listSkills(): Observable<SkillOption[]> {
    return this.http.get<any>(BASE_URL + apiUrl.getAllSkills).pipe(
      map((res) => {
        const code = res?.response?.code;
        if (code !== 200 && code !== 204) {
          throw new Error(res?.response?.message || 'Could not load skills');
        }
        const items = Array.isArray(res?.data?.items) ? res.data.items : [];
        const seen = new Set<string>();
        const skills: SkillOption[] = [];
        items.forEach((item: any) => {
          const name = String(item?.name || '').trim();
          const key = name.toLowerCase();
          if (!name || seen.has(key) || item?.isDelete || item?.isSuspend) {
            return;
          }
          seen.add(key);
          skills.push({
            id: String(item?._id || ''),
            name,
            roleId: String(item?.role_id || ''),
            roleName: String(item?.role_name || '').trim(),
          });
        });
        return skills.sort((a, b) => a.name.localeCompare(b.name));
      })
    );
  }

  listHeadlineRoles(): Observable<CityOption[]> {
    return this.http.get<any>(BASE_URL + apiUrl.jobRoleDropdown).pipe(
      map((res) => {
        const code = res?.response?.code;
        if (code !== 200 && code !== 204) {
          throw new Error(res?.response?.message || 'Could not load headlines');
        }
        const items = Array.isArray(res?.data?.items) ? res.data.items : [];
        return items
          .filter((item: any) => {
            const status = String(item?.status || 'approved').toLowerCase();
            return status === 'approved' && !item?.isDelete && !item?.isSuspend;
          })
          .map((item: any) => ({
            id: String(item?._id || ''),
            name: String(item?.name || '').trim(),
          }))
          .filter((item: CityOption) => item.id && item.name)
          .sort((a: CityOption, b: CityOption) => a.name.localeCompare(b.name));
      })
    );
  }

  createOtherHeadline(name: string): Observable<{ id: string; name: string; status: string }> {
    return this.http.post<any>(BASE_URL + apiUrl.jobRoleOther, { name: name.trim() }).pipe(
      map((res) => {
        const code = res?.response?.code;
        const data = res?.data;
        if ((code === 200 || code === 201) && data?.name) {
          return {
            id: String(data._id || ''),
            name: String(data.name).trim(),
            status: String(data.status || 'pending'),
          };
        }
        throw new Error(res?.response?.message || 'Could not add job role');
      })
    );
  }

  listJobRoles(): Observable<CityOption[]> {
    return this.http.get<any>(BASE_URL + apiUrl.getAllJobRoles).pipe(
      map((res) => {
        const code = res?.response?.code;
        if (code !== 200 && code !== 204) {
          throw new Error(res?.response?.message || 'Could not load job roles');
        }
        const items = Array.isArray(res?.data?.items) ? res.data.items : [];
        return items
          .filter((item: any) => !item?.isDelete && !item?.isSuspend)
          .map((item: any) => ({
            id: String(item?._id || ''),
            name: String(item?.name || '').trim(),
          }))
          .filter((item: CityOption) => item.id && item.name)
          .sort((a: CityOption, b: CityOption) => a.name.localeCompare(b.name));
      })
    );
  }

  createSkill(name: string, roleId: string, roleName: string): Observable<SkillOption> {
    return this.http
      .post<any>(BASE_URL + apiUrl.skillCreate, {
        name: name.trim(),
        role_id: roleId,
        role_name: roleName,
      })
      .pipe(
        map((res) => {
          const code = res?.response?.code;
          const data = res?.data;
          if ((code === 200 || code === 201) && data?.name) {
            return {
              id: String(data._id || ''),
              name: String(data.name).trim(),
              roleId: String(data.role_id || roleId),
              roleName: String(data.role_name || roleName).trim(),
            };
          }
          throw new Error(res?.response?.message || 'Could not create skill');
        })
      );
  }

  listCountries(): Observable<CountryOption[]> {
    return this.http
      .get<any>(BASE_URL + apiUrl.getAllCountries + '?isDelete=false&isSuspend=false')
      .pipe(
        map((res) => {
          const code = res?.response?.code;
          if (code !== 200 && code !== 204) {
            throw new Error(res?.response?.message || 'Could not load countries');
          }
          const items = Array.isArray(res?.data?.items) ? res.data.items : [];
          const byCode = new Map<string, CountryOption>();
          items
            .filter((item: any) => item?.isDelete !== true && item?.isSuspend !== true)
            .forEach((item: any) => {
              const phoneCode = dialCode(item?.phoneCode);
              const name = String(item?.name || '').trim();
              if (!phoneCode || !name || byCode.has(phoneCode)) {
                return;
              }
              byCode.set(phoneCode, {
                id: String(item?._id || ''),
                name,
                phoneCode,
              });
            });
          return Array.from(byCode.values()).sort(
            (a, b) => Number(a.phoneCode.replace('+', '')) - Number(b.phoneCode.replace('+', ''))
          );
        })
      );
  }

  listCities(): Observable<CityOption[]> {
    return this.http.get<any>(BASE_URL + apiUrl.getAllCities).pipe(
      map((res) => {
        const code = res?.response?.code;
        if (code !== 200 && code !== 204) {
          throw new Error(res?.response?.message || 'Could not load cities');
        }
        const items = Array.isArray(res?.data?.items) ? res.data.items : [];
        return items
          .map((city: any) => ({
            id: String(city?._id || ''),
            name: String(city?.name || '').trim(),
          }))
          .filter((city: CityOption) => city.id && city.name)
          .sort((a: CityOption, b: CityOption) => a.name.localeCompare(b.name));
      })
    );
  }
}

export function emptyProfile(): JobseekerProfile {
  return {
    name: '',
    email: '',
    countryCode: '+91',
    phone: '',
    dateOfBirth: '',
    gender: '',
    headline: '',
    summary: '',
    skills: [],
    education: [],
    experience: [],
    addressLine1: '',
    addressLine2: '',
    addressLocation: '',
    addressZip: '',
    addressRecord: null,
    currentLocationId: '',
    preferredLocationIds: [],
    preferredJobTypes: [],
    expectedSalary: '',
    resumeIds: [],
    profileId: '',
  };
}

export function emptyEducation(): EducationRow {
  return {
    qualification: '',
    institutionName: '',
    universityOrBoard: '',
    startYear: '',
    endYear: '',
    markType: '',
    markValue: '',
    isCurrentlyStudying: false,
    specialization: '',
  };
}

export function emptyExperience(): ExperienceRow {
  return {
    companyName: '',
    jobTitle: '',
    employmentType: 'Full-time',
    department: '',
    jobLocation: '',
    startDate: '',
    endDate: '',
    isCurrentlyWorking: false,
    responsibilities: '',
    salary: '',
  };
}

function toProfile(data: any): JobseekerProfile {
  const address = Array.isArray(data?.address) ? data.address[0] : null;
  const mobile = data?.mobileNumber || {};
  const profile = emptyProfile();
  profile.name = text(data?.name);
  profile.email = text(data?.email);
  profile.countryCode = text(mobile.countryCode) || '+91';
  profile.phone = text(mobile.number);
  profile.dateOfBirth = dateInput(data?.dateOfBirth);
  profile.gender = text(data?.gender);
  profile.headline = text(data?.headline);
  profile.summary = text(data?.summary);
  profile.skills = stringList(data?.skills);
  profile.education = Array.isArray(data?.education) ? data.education.map(toEducation) : [];
  profile.experience = Array.isArray(data?.experience) ? data.experience.map(toExperience) : [];
  profile.addressLine1 = text(address?.line1);
  profile.addressLine2 = text(address?.line2);
  profile.addressLocation = text(address?.location);
  profile.addressZip = text(address?.zip);
  profile.addressRecord = address || null;
  profile.currentLocationId = referenceId(data?.currentLocationId);
  profile.preferredLocationIds = Array.isArray(data?.preferredLocations)
    ? data.preferredLocations.map(referenceId).filter(Boolean)
    : [];
  profile.preferredJobTypes = stringList(data?.preferredJobTypes);
  profile.expectedSalary = data?.expectedSalary === 0 || data?.expectedSalary ? String(data.expectedSalary) : '';
  profile.resumeIds = Array.isArray(data?.resumeIds) ? data.resumeIds.map((id: any) => referenceId(id)).filter(Boolean) : [];
  profile.profileId = text(data?.profileId);
  return profile;
}

function toUpdateBody(profile: JobseekerProfile, section: ProfileSection): Record<string, any> {
  let countryCode = profile.countryCode.trim();
  if (countryCode && !countryCode.startsWith('+')) {
    countryCode = `+${countryCode}`;
  }
  const body: Record<string, any> = {
    name: profile.name.trim(),
    email: profile.email.trim(),
    mobileNumber: {
      countryCode,
      number: profile.phone.trim(),
    },
  };

  if (section === 'basic') {
    if (profile.dateOfBirth) {
      body.dateOfBirth = new Date(profile.dateOfBirth).toISOString();
    }
    if (profile.gender) {
      body.gender = profile.gender;
    }
    body.headline = profile.headline.trim();
    body.summary = profile.summary.trim();
    body.profileId = profile.profileId.trim();
    body.preferredJobTypes = profile.preferredJobTypes;
    body.address = addressPayload(profile);
    if (profile.currentLocationId) {
      body.currentLocationId = profile.currentLocationId;
    }
    body.preferredLocations = (profile.preferredLocationIds || []).filter(Boolean);
    if (profile.expectedSalary.trim()) {
      body.expectedSalary = Number(profile.expectedSalary);
    }
  }

  if (section === 'skills') {
    body.skills = profile.skills.map((skill) => skill.trim()).filter(Boolean);
  }

  if (section === 'education') {
    body.education = profile.education.map((row) => {
      const item: Record<string, any> = {
        qualification: row.qualification.trim(),
        institutionName: row.institutionName.trim(),
        startYear: Number(row.startYear),
        markValue: Number(row.markValue),
        isCurrentlyStudying: !!row.isCurrentlyStudying,
      };
      if (row.universityOrBoard.trim()) item.universityOrBoard = row.universityOrBoard.trim();
      if (row.specialization.trim()) item.specialization = row.specialization.trim();
      if (row.markType) item.markType = row.markType;
      if (!row.isCurrentlyStudying && row.endYear) item.endYear = Number(row.endYear);
      return item;
    });
  }

  if (section === 'experience') {
    body.experience = profile.experience.map((row) => {
      const item: Record<string, any> = {
        companyName: row.companyName.trim(),
        jobTitle: row.jobTitle.trim(),
        employmentType: row.employmentType,
        startDate: new Date(row.startDate).toISOString(),
        isCurrentlyWorking: !!row.isCurrentlyWorking,
      };
      if (row.department.trim()) item.department = row.department.trim();
      if (row.jobLocation.trim()) item.jobLocation = row.jobLocation.trim();
      if (row.responsibilities.trim()) item.responsibilities = row.responsibilities.trim();
      if (!row.isCurrentlyWorking && row.endDate) item.endDate = new Date(row.endDate).toISOString();
      if (row.salary.trim()) item.salary = Number(row.salary);
      return item;
    });
  }

  return body;
}

function addressPayload(profile: JobseekerProfile): Record<string, any>[] {
  const line1 = profile.addressLine1.trim();
  if (!line1) {
    return [];
  }
  const previous = profile.addressRecord || {};
  const item: Record<string, any> = { line1 };
  if (profile.addressLine2.trim()) item.line2 = profile.addressLine2.trim();
  if (profile.addressLocation.trim()) item.location = profile.addressLocation.trim();
  if (profile.addressZip.trim()) item.zip = profile.addressZip.trim();
  ['city', 'district', 'state', 'country'].forEach((key) => {
    const id = referenceId(previous[key]);
    if (id) {
      item[key] = id;
    }
  });
  return [item];
}

function toEducation(row: any): EducationRow {
  const item = emptyEducation();
  item.qualification = text(row?.qualification);
  item.institutionName = text(row?.institutionName);
  item.universityOrBoard = text(row?.universityOrBoard);
  item.startYear = row?.startYear ? String(row.startYear) : '';
  item.endYear = row?.endYear ? String(row.endYear) : '';
  item.markType = text(row?.markType);
  item.markValue = row?.markValue === 0 || row?.markValue ? String(row.markValue) : '';
  item.isCurrentlyStudying = !!row?.isCurrentlyStudying;
  item.specialization = text(row?.specialization);
  return item;
}

function toExperience(row: any): ExperienceRow {
  const item = emptyExperience();
  item.companyName = text(row?.companyName);
  item.jobTitle = text(row?.jobTitle);
  item.employmentType = text(row?.employmentType) || 'Full-time';
  item.department = text(row?.department);
  item.jobLocation = text(row?.jobLocation);
  item.startDate = dateInput(row?.startDate);
  item.endDate = dateInput(row?.endDate);
  item.isCurrentlyWorking = !!row?.isCurrentlyWorking;
  item.responsibilities = text(row?.responsibilities);
  item.salary = row?.salary === 0 || row?.salary ? String(row.salary) : '';
  return item;
}

function stringList(value: any): string[] {
  return Array.isArray(value) ? value.map((item) => text(item)).filter(Boolean) : [];
}

function text(value: any): string {
  return value == null ? '' : String(value).trim();
}

function dialCode(value: any): string {
  const digits = text(value).replace(/[^\d]/g, '');
  return digits ? `+${digits}` : '';
}

function dateInput(value: any): string {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString().slice(0, 10);
}

function referenceId(value: any): string {
  if (!value) {
    return '';
  }
  if (typeof value === 'string') {
    return value;
  }
  return value._id ? String(value._id) : '';
}
