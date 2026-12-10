import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../../_config/api.config';
// RxJS
import { Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
// CRUD
import { QueryParamsModel } from '../../_base/crud';
// Model
import { Attribute } from '../_models/attribute.model';

const BASE_URL = environment.apiUrl;

@Injectable({
  providedIn: 'root',
})
export class AttributesService {
  constructor(private http: HttpClient) {}

  // POST: Create an attribute
  addAttribute(attribute: any): Observable<any> {
    return this.http.post<Attribute>(BASE_URL + apiUrl.attributeCreate, attribute);
  }

  // PUT: Update attribute
  updateAttribute(attribute: any): Observable<any> {
    return this.http.put<Attribute>(BASE_URL + apiUrl.attributeUpdate, attribute);
  }

  // DELETE: Delete an attribute
  deleteAttribute(_id: string, isDelete: boolean = true): Observable<any> {
    return this.http.delete(
      BASE_URL +
        apiUrl.attributeDelete +
        '?_id=' +
        _id +
        '&isDelete=' +
        isDelete
    );
  }

  // PUT: Suspend / reinstate an attribute
  suspendAttribute(attribute: any): Observable<any> {
    return this.http.put<Attribute>(BASE_URL + apiUrl.attributeSuspend, attribute);
  }

  // GET: Fetch single attribute
  getAttribute(_id: string): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.attributeSingle + '?_id=' + _id);
  }

  // GET: Fetch attribute list
  getAllAttributes(queryParams: QueryParamsModel): Observable<any> {
    return this.http
      .get<any>(
        BASE_URL +
          apiUrl.getAllAttributes +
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
