// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

//var pjson = require('../../package.json');

export const environment = {
  production: false,
  envName: 'local',
  versionName: '1.0.0' + '- LOCAL',
  versionCode: 1,
  accessTokenKey: 'accessTokenFDev',
  refreshTokenKey: 'refreshTokenFDev',
  userSession: 'userSessionFDev',
  clientIpv4: 'clientIpv4FDev',
  clientMac: 'clientMacFDev',

  //encryption
  encryptKey: 1203199320052021,
  encryptIV: 1203199320052021,

  // Google Services
  reCAPTCHASiteKey: '6LeOIecfAAAAAP_ccAWcjZJuPEy0TqHbDatnM2FI',
  googlePlacesRestriction: ['IN', 'CA'],
  googleApiKey: '',

  // App URL
  apiUrl: 'http://localhost:3000',

  email: 'support@opsotech.com',
  phone: '+91 8047363647',
  whatsapp: '+91 9535269696',

};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
