import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../../_config/api.config';
import { QueryParamsModel } from '../../_base/crud';
import { Skill } from '../_models/skill.model';

const BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root'
})
export class SkillsService {
  constructor(private http: HttpClient) {}

  addSkill(skill: any): Observable<any> {
    return this.http.post<Skill>(BASE_URL + apiUrl.skillCreate, skill);
  }

  updateSkill(skill: any): Observable<any> {
    return this.http.put<Skill>(BASE_URL + apiUrl.skillUpdate, skill);
  }

  deleteSkill(_id: string, isDelete: boolean = true): Observable<any> {
    return this.http.delete(
      BASE_URL + apiUrl.skillDelete + '?_id=' + _id + '&isDelete=' + isDelete
    );
  }

  suspendSkill(skill: any): Observable<any> {
    return this.http.put<Skill>(BASE_URL + apiUrl.skillSuspend, skill);
  }

  getSkill(_id: string): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.skillSingle + '?_id=' + _id);
  }

  getAllSkills(queryParams: QueryParamsModel): Observable<any> {
    return this.http
      .get<any>(
        BASE_URL +
          apiUrl.getAllSkills +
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
        mergeMap(res => {
          if (res?.response?.code === 200) {
            return of({
              items: res.data?.items || [],
              totalCount: res.data?.totalCount || 0
            });
          }
          return of({ items: [], totalCount: 0 });
        })
      );
  }
}
