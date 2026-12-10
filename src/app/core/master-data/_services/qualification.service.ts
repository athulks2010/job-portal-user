import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../../_config/api.config';
import { QueryParamsModel } from '../../_base/crud';
import { Qualification } from '../_models/qualification.model';

const BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root',
})
export class QualificationsService {
  constructor(private http: HttpClient) {}

  addQualification(qualification: any): Observable<any> {
    return this.http.post<Qualification>(BASE_URL + apiUrl.qualificationCreate, qualification);
  }

  updateQualification(qualification: any): Observable<any> {
    return this.http.put<Qualification>(BASE_URL + apiUrl.qualificationUpdate, qualification);
  }

  deleteQualification(_id: string, isDelete: boolean = true): Observable<any> {
    return this.http.delete(
      BASE_URL +
        apiUrl.qualificationDelete +
        '?_id=' +
        _id +
        '&isDelete=' +
        isDelete
    );
  }

  suspendQualification(qualification: any): Observable<any> {
    return this.http.put<Qualification>(BASE_URL + apiUrl.qualificationSuspend, qualification);
  }

  getQualification(_id: string): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.qualificationSingle + '?_id=' + _id);
  }

  getAllQualifications(queryParams: QueryParamsModel): Observable<any> {
    return this.http
      .get<any>(
        BASE_URL +
          apiUrl.getAllQualifications +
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
          } else {
            return of({ items: [], totalCount: 0 });
          }
        })
      );
  }
}
