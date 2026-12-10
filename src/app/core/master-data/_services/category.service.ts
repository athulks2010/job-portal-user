import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../../_config/api.config';
import { QueryParamsModel } from '../../_base/crud';
import { Category } from '../_models/category.model';

const BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root',
})
export class CategoriesService {
  constructor(private http: HttpClient) {}

  addCategory(category: any): Observable<any> {
    return this.http.post<Category>(BASE_URL + apiUrl.categoryCreate, category);
  }

  updateCategory(category: any): Observable<any> {
    return this.http.put<Category>(BASE_URL + apiUrl.categoryUpdate, category);
  }

  deleteCategory(_id: string, isDelete: boolean = true): Observable<any> {
    return this.http.delete(
      BASE_URL +
        apiUrl.categoryDelete +
        '?_id=' +
        _id +
        '&isDelete=' +
        isDelete
    );
  }

  suspendCategory(category: any): Observable<any> {
    return this.http.put<Category>(BASE_URL + apiUrl.categorySuspend, category);
  }

  getCategory(_id: string): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.categorySingle + '?_id=' + _id);
  }

  getAllCategories(queryParams: QueryParamsModel): Observable<any> {
    return this.http
      .get<any>(
        BASE_URL +
          apiUrl.getAllCategories +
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
