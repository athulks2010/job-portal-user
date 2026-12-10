export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // Strictly [longitude, latitude]
}

export interface SelectedLocation {
  cityId: string;
  localityId: string | null;
  cityName: string;
  localityName: string;
  coordinates: [number, number]; // [longitude, latitude]
}

export class Locality {
  _id?: string;
  cityId?: string;
  cityName?: string;
  name?: string;
  pincode?: string;
  isPopularHub?: boolean;
  isActive?: boolean;
  isSuspend?: boolean;
  isDelete?: boolean;
  location?: GeoPoint;
  createdAt?: string;
  modifiedAt?: string;

  clear() {
    this._id = '';
    this.cityId = '';
    this.cityName = '';
    this.name = '';
    this.pincode = '';
    this.isPopularHub = false;
    this.isActive = true;
    this.isSuspend = false;
    this.isDelete = false;
    this.location = {
      type: 'Point',
      coordinates: [0, 0],
    };
  }
}
