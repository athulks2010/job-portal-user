import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, mergeMap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../../_config/api.config';
import { QueryParamsModel } from '../../_base/crud';
import { Locality } from '../_models/locality.model';

const BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root',
})
export class LocalitiesService {
  constructor(private http: HttpClient) {}

  autocomplete(query: string, cityId?: string): Observable<Locality[]> {
    let params = new HttpParams().set('q', query);
    if (cityId) {
      params = params.set('cityId', cityId);
    }
    return this.http
      .get<any>(BASE_URL + apiUrl.localityAutocomplete, { params })
      .pipe(
        map((res) => {
          if (res?.response?.code === 200) {
            return res.data?.items || [];
          }
          return [];
        })
      );
  }

  geocodeLocality(payload: {
    cityId: string;
    cityName: string;
    localityName: string;
    pincode?: string;
    isPopularHub?: boolean;
  }): Observable<any> {
    return this.http.post<any>(BASE_URL + apiUrl.localityGeocode, payload);
  }

  addLocality(locality: any): Observable<any> {
    return this.http.post<any>(BASE_URL + apiUrl.localityCreate, locality);
  }

  updateLocality(locality: any): Observable<any> {
    return this.http.put<any>(BASE_URL + apiUrl.localityUpdate, locality);
  }

  deleteLocality(_id: string, isDelete: boolean = true): Observable<any> {
    return this.http.delete<any>(
      BASE_URL + apiUrl.localityDelete + '?_id=' + _id + '&isDelete=' + isDelete
    );
  }

  suspendLocality(locality: { _id: string; isSuspend: string }): Observable<any> {
    return this.http.put<any>(BASE_URL + apiUrl.localitySuspend, locality);
  }

  getLocality(_id: string): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.localitySingle + '?_id=' + _id);
  }

  getAllLocalities(queryParams: QueryParamsModel): Observable<any> {
    return this.http
      .get<any>(
        BASE_URL +
          apiUrl.getAllLocalities +
          '?pageSize=' +
          queryParams.pageSize +
          '&pageNumber=' +
          queryParams.pageNumber +
          '&sortField=' +
          queryParams.sortField +
          '&sortOrder=' +
          queryParams.sortOrder +
          '&searchText=' +
          queryParams.searchText +
          queryParams.filter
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

  findNearbyJobs(
    lat: number,
    lng: number,
    radiusKm: number = 10,
    workMode?: string,
    limit: number = 20
  ): Observable<any> {
    let params = new HttpParams()
      .set('lat', String(lat))
      .set('lng', String(lng))
      .set('radius_km', String(radiusKm))
      .set('limit', String(limit));

    if (workMode) {
      params = params.set('workMode', workMode);
    }

    return this.http.get<any>(BASE_URL + apiUrl.jobsNearby, { params });
  }
}
