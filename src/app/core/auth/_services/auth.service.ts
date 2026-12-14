import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Module } from '../_models/module.model';
import { Role } from '../_models/role.model';
import { mergeMap, catchError, map } from 'rxjs/operators';
import { QueryParamsModel } from '../../_base/crud';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../_config/api.config';

const BASE_URL = environment.apiUrl;

@Injectable()
export class AuthService {
  constructor(private http: HttpClient) { }

  // Login API
  login(data: any): Observable<any> {
    return this.http.post<any>(BASE_URL + apiUrl.login, data);
  }

  // Company / Employer Self-Registration API
  registerCompany(data: any): Observable<any> {
    return this.http.post<any>(BASE_URL + apiUrl.companyRegister, data);
  }

  // Jobseeker Registration & OTP APIs
  registerJobseeker(data: any): Observable<any> {
    return this.http.post<any>(BASE_URL + apiUrl.jobseekerRegister, data);
  }

  verifyJobseekerOtp(data: any): Observable<any> {
    return this.http.post<any>(BASE_URL + apiUrl.jobseekerVerifyOtp, data);
  }

  resendJobseekerOtp(data: any): Observable<any> {
    return this.http.post<any>(BASE_URL + apiUrl.jobseekerResendOtp, data);
  }

  // Forgot Password API
  forgotPassword(data: any): Observable<any> {
    return this.http.post<any>(BASE_URL + apiUrl.forgotPassword, data);
  }

  // Confirm Password API
  resetPassword(newPassword: string, accessToken: string): Observable<any> {
    var data = {
      password: newPassword
    };
    const httpOptions = {
      headers: new HttpHeaders({
        'authorization': `Bearer ${accessToken}`,
      })
    };
    return this.http.post<any>(BASE_URL + apiUrl.resetPassword, data, httpOptions);
  }

  // Get user details by token API
  refreshToken(): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.refreshToken);
  }

  // Get user details by token API
  getUserByToken(): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.getUserByToken);
  }

  // Get company details by ID API
  getCompanyById(_id: string): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.company + '?_id=' + encodeURIComponent(_id));
  }

  // Change Password API
  changePassword(data: any): Observable<any> {
    return this.http.put<any>(BASE_URL + apiUrl.changePassword, data);
  }

  changePasswordByAdmin(data: any): Observable<any> {
    return this.http.put<any>(BASE_URL + apiUrl.changePasswordByAdmin, data);
  }


  // Update Profle
  updateProfile(data: any): Observable<any> {
    console.log(data);
    return this.http.put<any>(BASE_URL + apiUrl.updateProfile, data);
  }

  // Module
  getAllModules(): Observable<Module[]> {
    return this.http.get<Module[]>(BASE_URL + apiUrl.getAllModules).pipe(
      mergeMap((res: any) => {
        console.log(res);
        if (res.response.code === 200) {
          const result = res.data.items || [];
          return of(result);
        } else {
          const result = [];
          return of(result);
        }
      })
    );
  }

  // Roles Lookup API: /role/lookup
  getRoleLookup(): Observable<Role[]> {
    return this.http.get<any>(BASE_URL + apiUrl.roleLookup).pipe(
      mergeMap((res: any) => {
        if (Number(res?.response?.code) === 200 || Number(res?.status) === 200) {
          const result = res.data?.items || res.data?.list || (Array.isArray(res.data) ? res.data : []);
          return of(result);
        } else if (Array.isArray(res?.data)) {
          return of(res.data);
        } else if (Array.isArray(res)) {
          return of(res);
        } else {
          return of([]);
        }
      }),
      catchError((err) => {
        console.warn('Error fetching roles from /role/lookup:', err);
        return of([]);
      })
    );
  }

  // Roles API: /role/all
  getAllRoles(queryParam?: string): Observable<Role[]> {
    const query = queryParam !== undefined ? queryParam : '?isDelete=false';
    return this.http.get<any>(BASE_URL + apiUrl.getAllRoles + query).pipe(
      mergeMap((res: any) => {
        if (res?.response?.code === 200 || res?.status === 200) {
          const result = res.data?.items || res.data?.list || (Array.isArray(res.data) ? res.data : []);
          return of(result);
        } else if (Array.isArray(res?.data)) {
          return of(res.data);
        } else if (Array.isArray(res)) {
          return of(res);
        } else {
          return of([]);
        }
      }),
      catchError((err) => {
        console.warn('Error fetching roles from /role/all:', err);
        return of([]);
      })
    );
  }

  // Admin / Users API: /admin/all
  getAllAdmins(params: any = {}): Observable<any[]> {
    return this.http.get<any>(BASE_URL + apiUrl.getAllAdmins, { params }).pipe(
      mergeMap((res: any) => {
        if (res?.response?.code === 200 || res?.status === 200) {
          const result = res.data?.items || res.data?.list || (Array.isArray(res.data) ? res.data : []);
          return of(result);
        } else if (Array.isArray(res?.data)) {
          return of(res.data);
        } else if (Array.isArray(res)) {
          return of(res);
        } else {
          return of([]);
        }
      }),
      catchError((err) => {
        console.warn('Error fetching admins from /admin/all:', err);
        return of([]);
      })
    );
  }

  // FETCH =>  GET: get role by id
  getRole(_id): Observable<Role> {
    console.log('reached single role')
    return this.http.get<Role>(BASE_URL + apiUrl.role + '?_id=' + _id);
  }

  // CREATE =>  POST: add a new role to the server
  createRole(role: Partial<Role>): Observable<Role> {
    console.log("service role", role);

    return this.http.post<Role>(BASE_URL + apiUrl.roleCreate, role);
  }

  // UPDATE => PUT: update the role on the server
  updateRole(role: Role): Observable<any> {
    return this.http.put(BASE_URL + apiUrl.roleUpdate, role);

  }

  // DELETE => delete the role from the server
  deleteRole(role: Role): Observable<Role> {
    return this.http.delete<Role>(BASE_URL + apiUrl.roleDelete + '?_id=' + role._id + '&isDelete=' + role.isDelete);

  }

  // Find role filter/sort api
  findRoles(queryParams: QueryParamsModel): Observable<any> {
    return this.http.get<any>(BASE_URL + apiUrl.getAllRoles + '?sortField=' + queryParams.sortField + '&sortOrder=' + queryParams.sortOrder + '&pageNumber=' + queryParams.pageNumber + '&pageSize=' + queryParams.pageSize + '&searchText=' + queryParams.searchText).pipe(
      mergeMap((res: any) => {
        console.log(res);
        if (res.response.code === 200) {
          const result = {
            items: res.data.items,
            totalCount: res.data.totalCount
          };
          return of(result);
        } else {
          const result = {
            items: [],
            totalCount: 0
          };
          return of(result);
        }
      })
    );
  }

  // FETCH =>  GET: get role by id
  getPartnerKey(_id): Observable<Role> {
    return this.http.get<Role>(BASE_URL + apiUrl.partnerKey + '?partnerId=' + _id);
  }

  /*
   * Handle Http operation that failed.
   * Let the app continue.
   *
 * @param operation - name of the operation that failed
   * @param result - optional value to return as the observable result
   */
  private handleError<T>(operation = 'operation', result?: any) {
    return (error: any): Observable<any> => {
      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead
      // Let the app keep running by returning an empty result.
      return of(result);
    };
  }
}
