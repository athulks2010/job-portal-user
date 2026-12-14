import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../../_config/api.config';

const BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root',
})
export class CitiesService {
  constructor(private http: HttpClient) {}

  getCities(stateId: string | null = null) {
    let params = new HttpParams().set('pageSize', '500').set('pageNumber', '1');
    if (stateId) {
      params = params.set('stateId', stateId);
    }
    return this.http.get<any>(BASE_URL + apiUrl.getAllCities, { params });
  }
}

