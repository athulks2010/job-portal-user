import { Role } from './role.model';
import { UploadFile } from '../../upload/_models/uploadFile.model';

export class User {
  _id: string;
  mobileNumber: {
    number: number,
    countryCode: number
  };
  name: string;
  email: string;
  verified: boolean;
  dateOfJoining: string;
  role: Role;
  status: {
    isSuspend: boolean,
    suspendReason: string,
    isDelete: boolean,
    deleteReason: string
  };
  uniqueId: string;
  empId:string;
  firstTimeLogin: boolean;
  isSuperAdmin: boolean;
  isDeveloper: boolean;
  profileImageId: string;
  customerId?:string;
  userType?:string;

  address: {
    line1: string,
    line2: string,
    city: string,
    state: string,
    country: string,
    zip: string,
  };
  activeStatus: boolean;
  // profileImageId: string;
  profileImage: UploadFile;
  // zone: Zone[];
  city: any[];
  partnerId: string;
  partnerID: string;
  partnerType: string;
  isDelete: boolean;
  isDeleteReason: string;


  clear(): void {
    this._id = undefined;
    this.mobileNumber = {
      number: undefined,
      countryCode: 91
    };
    this.name = '';
    this.email = '';
    this.verified = false;
    this.dateOfJoining = '';
    this.role = new Role();
    this.role.clear();
    this.status = {
      isSuspend: false,
      suspendReason: '',
      isDelete: false,
      deleteReason: ''
    };
    this.uniqueId = undefined;
    this.firstTimeLogin = true;
    this.isSuperAdmin = false;
    this.isDeveloper = false;
    this.profileImageId = '';
    this.customerId = undefined;
    this.userType = '';

    this.address = {
      line1: '',
      line2: '',
      city: '',
      state: '',
      country: '',
      zip: undefined
    };

    this.activeStatus = false;
    this.profileImageId = undefined;
    this.profileImage = new UploadFile();
    this.profileImage.clear();
    // this.zone = [];
    this.city = [];
    this.partnerId = undefined;
    this.partnerID = undefined;
    this.partnerType = undefined;
    this.isDelete = false;
    this.isDeleteReason = '';

  }
}
