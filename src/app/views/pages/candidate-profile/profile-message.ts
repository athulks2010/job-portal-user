import { JobseekerProfile } from '../../../core/profile/profile.service';

export function prepareIdentity(profile: JobseekerProfile): string {
  const name = profile.name.trim();
  const email = profile.email.trim();
  let countryCode = profile.countryCode.trim();
  const phone = profile.phone.trim();
  if (!countryCode.startsWith('+')) {
    countryCode = countryCode ? `+${countryCode}` : '+91';
  }
  profile.countryCode = countryCode;
  if (!name || !email) {
    return 'Name and email are required. Add them in Basic information first.';
  }
  if (!/^\+\d{1,4}$/.test(countryCode) || !/^\d{6,15}$/.test(phone)) {
    return 'Enter a country code like +91 and a phone number of 6 to 15 digits in Basic information.';
  }
  return '';
}

export function messageOf(err: any, fallback: string): string {
  const apiMessage = err?.error?.response?.message;
  if (Array.isArray(apiMessage)) {
    return apiMessage.join(', ');
  }
  if (typeof apiMessage === 'string' && apiMessage.trim()) {
    return apiMessage;
  }
  if (typeof err?.message === 'string' && err.message.trim() && !err.message.startsWith('Http failure')) {
    return err.message;
  }
  return fallback;
}
