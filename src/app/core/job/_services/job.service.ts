import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../../_config/api.config';
import { QueryParamsModel } from '../../_base/crud';
import { Job } from '../_models/job.model';

const BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root',
})
export class JobService {
  constructor(private http: HttpClient) {}

  addJob(job: any): Observable<any> {
    return this.http.post<Job>(BASE_URL + apiUrl.jobCreate, job);
  }

  updateJob(job: any): Observable<any> {
    return this.http.put<Job>(BASE_URL + apiUrl.jobUpdate, job);
  }

  deleteJob(_id: string, isDelete: boolean = true): Observable<any> {
    return this.http.delete(
      BASE_URL +
        apiUrl.jobDelete +
        '?_id=' +
        _id +
        '&isDelete=' +
        isDelete
    );
  }

  updateJobStatus(payload: { _id: string; status: string; comments?: string }): Observable<any> {
    return this.http.put(BASE_URL + apiUrl.jobStatusUpdate, payload);
  }

  renewJob(payload: { _id: string; days?: number }): Observable<any> {
    return this.http.put(BASE_URL + apiUrl.jobRenew, payload);
  }

  getJob(_id: string): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.jobSingle + '?_id=' + _id);
  }

  getAllJobs(queryParams: QueryParamsModel): Observable<any> {
    return this.http
      .get<any>(
        BASE_URL +
          apiUrl.getAllJobs +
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
          if (res?.response?.code === 200 || res?.response?.code === 204) {
            return of({
              items: res.data?.items || [],
              totalCount: res.data?.totalCount || 0,
            });
          }
          return of({ items: [], totalCount: 0 });
        })
      );
  }
}
