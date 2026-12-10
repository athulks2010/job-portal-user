// Staging environment configuration

export const environment = {
  production: false,
  envName: 'stage',
  versionName: '1.2.5-STAGE',
  versionCode: 30,
  accessTokenKey: 'accessTokenFStage',
  refreshTokenKey: 'refreshTokenFStage',
  userSession: 'userSessionFStage',
  clientIpv4: 'clientIpv4FStage',
  clientMac: 'clientMacFStage',

  // Encryption
  encryptKey: 1203199320052021,
  encryptIV: 1203199320052021,

  // Google Services
  reCAPTCHASiteKey: '6LeOIecfAAAAAP_ccAWcjZJuPEy0TqHbDatnM2FI',
  googlePlacesRestriction: ['IN'],
  googleApiKey: '',

  // App URL
  apiUrl: 'https://staging-api.keralalocaljobs.com',

  email: 'support@keralalocaljobs.com',
  phone: '+91 8047363647',
  whatsapp: '+91 9535269696'
};
