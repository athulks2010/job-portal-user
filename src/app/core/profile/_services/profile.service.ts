import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../../_config/api.config';

const BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  constructor(private http: HttpClient) {}

  getMyProfile(): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.profileMe);
  }

  updateMyProfile(body: Record<string, any>): Observable<any> {
    return this.http.put<any>(BASE_URL + apiUrl.profileUpdate, body);
  }

  getKycPacket(subjectType: string = 'company'): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.kycPacket, {
      params: new HttpParams().set('subjectType', subjectType),
    });
  }

  submitKycDocument(body: Record<string, any>): Observable<any> {
    return this.http.post<any>(BASE_URL + apiUrl.kycDocument, body);
  }

  updateKycDocument(body: Record<string, any>): Observable<any> {
    return this.http.put<any>(BASE_URL + apiUrl.kycDocument, body);
  }
}
