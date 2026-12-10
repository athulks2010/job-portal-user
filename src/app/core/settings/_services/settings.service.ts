import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../../_config/api.config';

const BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  constructor(private http: HttpClient) {}

  getSettings(): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.platformSettings).pipe(
      mergeMap(res => {
        if (res?.response?.code === 200 || res?.response?.code === 204) {
          return of(res.data?.item || { jobPostingAutoApprove: true });
        }
        return of({ jobPostingAutoApprove: true });
      })
    );
  }

  updateSettings(payload: { jobPostingAutoApprove?: boolean }): Observable<any> {
    return this.http.put(BASE_URL + apiUrl.platformSettings, payload);
  }
}
