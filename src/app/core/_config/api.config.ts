export const apiUrl = {
  /* Authentication & Profile */
  login: '/auth/login',
  jobseekerRegister: '/jobseeker/register',
  jobseekerVerifyOtp: '/jobseeker/verify-otp',
  companyRegister: '/company/register',
  jobseekerResendOtp: '/jobseeker/resend-otp',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  refreshToken: '/auth/refresh-token',
  getUserByToken: '/auth/profile',
  changePassword: '/auth/change-password',
  changePasswordByAdmin: '/auth/change-user-password',
  updateProfile: '/auth/member',
  profileMe: '/profile/me',
  profileUpdate: '/profile/update',

  /* KYC */
  kycPacket: '/kyc',
  kycDocument: '/kyc/document',
  kycPending: '/kyc/pending',
  getAllModules: '/module/all',
  getAllAdmins: '/admin/all',
  partnerKey: '/ptnrmngmt/auth/partnerkey',

  /* Roles */
  role: '/role/single',
  roleCreate: '/role/create',
  roleUpdate: '/role/update',
  roleDelete: '/role/delete',
  getAllRoles: '/role/all',
  roleLookup: '/role/lookup',

  /* Jobs & Job Roles */
  jobSingle: '/job/single',
  jobCreate: '/job/create',
  jobUpdate: '/job/update',
  jobDelete: '/job/delete',
  jobSuspend: '/job/suspend',
  jobStatusUpdate: '/job/status',
  jobRenew: '/job/renew',
  jobCompanyReview: '/job/company-review',
  getAllJobs: '/job/all',
  jobBrowse: '/job/browse',
  jobBrowseSingle: '/job/browse/single',
  jobsNearby: '/job/nearby',
  getAllJobRoles: '/job-role/all',
  jobRoleDropdown: '/job-role/dropdown',
  jobRoleOther: '/job-role/other',
  jobRoleCreate: '/job-role/create',

  /* Companies */
  company: '/company/single',
  companyCreate: '/company/create',
  companyUpdate: '/company/update',
  companyDelete: '/company/delete',
  companySuspend: '/company/suspend',
  getAllCompany: '/company/all',
  getAllCompanies: '/company/all',

  /* Master Data - Attributes */
  attributeSingle: '/attribute/single',
  attributeCreate: '/attribute/create',
  attributeUpdate: '/attribute/update',
  attributeDelete: '/attribute/delete',
  attributeSuspend: '/attribute/suspend',
  getAllAttributes: '/attribute/all',

  /* Master Data - Qualifications */
  qualificationSingle: '/qualification/single',
  qualificationCreate: '/qualification/create',
  qualificationUpdate: '/qualification/update',
  qualificationDelete: '/qualification/delete',
  qualificationSuspend: '/qualification/suspend',
  getAllQualifications: '/qualification/all',

  /* Master Data - Skills */
  skillSingle: '/skill/single',
  skillCreate: '/skill/create',
  skillUpdate: '/skill/update',
  skillDelete: '/skill/delete',
  skillSuspend: '/skill/suspend',
  getAllSkills: '/skill/all',

  /* Master Data - Categories */
  categorySingle: '/category/single',
  categoryCreate: '/category/create',
  categoryUpdate: '/category/update',
  categoryDelete: '/category/delete',
  categorySuspend: '/category/suspend',
  getAllCategories: '/category/all',

  /* Location & Locality */
  getAllCountries: '/country/all',
  getAllStates: '/state/all',
  getAllDistricts: '/district/all',
  getAllCities: '/city/all',
  localitySingle: '/locality/single',
  localityCreate: '/locality/create',
  localityUpdate: '/locality/update',
  localityDelete: '/locality/delete',
  localitySuspend: '/locality/suspend',
  getAllLocalities: '/locality/all',
  localityAutocomplete: '/locality/autocomplete',
  localityGeocode: '/locality/geocode',
  getAllCities: '/city/all',

  /* File Upload */
  getFileUploadSingle: '/file-upload/single',
  uploadFile: '/file-upload/create',
  bulkUploadFile: '/file-upload/bulk',
  bulkUploadFileUpdate: '/file-upload/bulk',
  getUploadedFile: '/file-upload/image',
  getUploadedFilePresign: '/file-upload/presignurl',
  deleteFileUpload: '/file-upload/delete',

  /* Job seeker resumes */
  resumeMine: '/resume/mine',
  resumeCreate: '/resume/create',
  resumeDefault: '/resume/default',
  resumeDelete: '/resume/delete',
  profileMe: '/profile/me',
  profileUpdate: '/profile/update',

  /* Documents & Remarks */
  document: '/documents/single',
  documentCreate: '/documents/create',
  getAllDocuments: '/documents/all',
  remark: '/remark/single',
  remarkCreate: '/remark/create',
  getAllRemarks: '/remark/all',

  /* Platform Settings */
  platformSettings: '/settings',

  /* Maps & External APIs */
  googleAutocomplete: '/fs/googlemap/places/auto',
  googlePlacesId: '/fs/googlemap/places',
  osmGetPlacesList: 'https://nominatim.openstreetmap.org/search'
};
