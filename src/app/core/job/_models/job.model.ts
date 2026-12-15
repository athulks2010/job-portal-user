export interface JobLocation {
  cityId?: string;
  cityName?: string;
  localityId?: string;
  localityName?: string;
  locationId?: string;
  locationName?: string;
  pincode?: string;
  isPrimary?: boolean;
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
}

export interface JobSkill {
  skillId: string;
  skillName?: string;
  isMandatory?: boolean;
  minExperienceMonths?: number;
}

export class Job {
  _id?: string;
  title?: string;
  companyId?: string;
  companyName?: string;
  postedByRecruiterId?: string;
  postedByRecruiterName?: string;
  jobReferenceCode?: string;
  categoryId?: string;
  categoryName?: string;
  subcategoryId?: string;
  subcategoryName?: string;
  jobRoleId?: string;
  jobRoleName?: string;
  workMode?: string;
  employmentType?: string;
  minExperienceYears?: number;
  maxExperienceYears?: number;
  isFresher?: boolean;
  qualificationId?: string;
  qualificationName?: string;
  specializationName?: string;
  noticePeriod?: string;
  preferredNoticePeriodId?: string;
  preferredNoticePeriodName?: string;
  salaryCurrency?: string;
  salaryMin?: number;
  salaryMax?: number;
  isSalaryDisclosed?: boolean;
  jobDescription?: string;
  vacanciesCount?: number;
  status?: string;
  isDraft?: boolean;
  isFeatured?: boolean;
  expiresAt?: string;
  locations?: JobLocation[];
  skills?: JobSkill[];
  viewsCount?: number;
  applicationCount?: number;
  isSuspend?: boolean;
  isDelete?: boolean;
  createdAt?: string;
  modifiedAt?: string;
  quotaMessage?: string;

  clear(): void {
    this._id = undefined;
    this.title = '';
    this.companyId = '';
    this.companyName = '';
    this.workMode = '';
    this.employmentType = '';
    this.jobDescription = '';
    this.vacanciesCount = 1;
    this.status = 'Draft';
    this.salaryCurrency = 'INR';
    this.isSalaryDisclosed = true;
    this.isFresher = false;
    this.locations = [];
    this.skills = [];
  }
}
