import { UploadFile } from '../../upload/_models/uploadFile.model';

export class Partner {
  _id: string;
  partnerName: string;
  shortName: string;
  prefixCode: string;
  partnerID: string;
  partnerType: string;
  mobileNumber: {
    number: number,
    countryCode: number
  };
  email: string;

  contact: {
    mobileNumber: {
      number: number,
      countryCode: number
    },
    email: string,
    name: string
  }
  verified: boolean;
  // address: string;
  address: {
    line1: string,
    line2: string,
    city: string,
    state: string,
    country: string,
    postalCode: number,
  };
  dateOfJoining: string;
  activeStatus: boolean;
  rating: string;
  isDelete: boolean;
  status: {
    isSuspend: Boolean,
    reason: String
  }
  branding: {
    brandColor: string,
    primaryColor: string,
    secondaryColor: string,
    bgColor: string,
    fontColor: string,
    logoImageId: string,
    logoImage: UploadFile,
  }
  zone: string[];
  city: string[];

  isTaxApplicable: boolean;
  isSubscriptionApplicable: boolean;
  isAPIuser: boolean;

  __v: number;


  clear(): void {
    this._id = undefined;
    this.partnerName = '';
    this.shortName = '';
    this.prefixCode = '';
    this.partnerID = '';
    this.partnerType = '';
    this.mobileNumber = {
      number: undefined,
      countryCode: undefined
    };
    this.email = '';
    this.contact = {
      mobileNumber: {
        number: undefined,
        countryCode: undefined
      },
      email: '',
      name: ''
    };
    this.verified = false;
    this.address = {
      line1: '',
      line2: '',
      city: '',
      state: '',
      country: '',
      postalCode: undefined
    };
    this.dateOfJoining = '';
    this.activeStatus = false;
    this.rating = '';
    this.isDelete = false;
    this.status = {
      isSuspend: false,
      reason: ''
    }
    this.branding = {
      brandColor: '#003466',
      primaryColor: '#1967D2',
      secondaryColor: '#828282',
      bgColor: '#ffffff',
      fontColor: '#282828',
      logoImageId: undefined,
      logoImage: new UploadFile(),
    }
    this.zone = [];
    this.city = [];

    this.isTaxApplicable = false;
    this.isSubscriptionApplicable = false;
    this.isAPIuser = false;

    this.__v = 0;
  }
}
