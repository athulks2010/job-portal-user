// Angular
import { Injectable } from "@angular/core";
import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpClient,
  HttpErrorResponse,
} from "@angular/common/http";

import { BehaviorSubject, Observable, throwError } from "rxjs";
import { catchError, filter, switchMap, take, tap } from "rxjs/operators";
import { environment } from "../../../../../environments/environment";
import { AuthService, Logout } from "src/app/core/auth";
import { AppState } from "src/app/core/reducers";
import { Store } from "@ngrx/store";
@Injectable()
export class InterceptService implements HttpInterceptor {

  private isRefreshing: boolean = false;
  private refreshTokenSubject: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);

  constructor(
    private http: HttpClient,
    private service: AuthService,
    private store: Store<AppState>,
  ) { }

  // intercept request and add token
  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {

    let request = this.createHeaders(req);

    return next.handle(request).pipe(
      // switchMap((event) => {
      //   if (event instanceof HttpResponse && event.status === 200) {
      //     // All went well!!!
      //   }
      // }),
      catchError(error => {
        const isPublicAuthRoute =
          request.url.includes("login") ||
          request.url.includes("register") ||
          request.url.includes("verify-otp") ||
          request.url.includes("resend-otp") ||
          request.url.includes("signup") ||
          request.url.includes("forgot-password") ||
          request.url.includes("reset-password") ||
          request.url.includes("change-password") ||
          request.url.includes("refresh-token") ||
          request.url.includes("/job/browse");

        if (error instanceof HttpErrorResponse && error.status === 401) {
          if (request.url.includes("refresh-token")) {
            this.store.dispatch(new Logout({ type: 'expired' }));
            return throwError(() => error);
          }
          if (!isPublicAuthRoute) {
            return this.refreshToken(request, next);
          }
          return throwError(() => error);
        } else if (error instanceof HttpErrorResponse && (error.status === 403)) {
          if (!isPublicAuthRoute) {
            this.store.dispatch(new Logout({ type: error.status === 403?'unautherizedUser':'unautherizedPartner' }));
          }
          return throwError(() => error);
        } else {
          return throwError(() => error);
        }
      })
    );
  }

  private createHeaders(request: HttpRequest<any>) {
    const isPublicAuthRoute =
      request.url.includes("reset-password") ||
      request.url.includes("forgot-password") ||
      request.url.includes("login") ||
      request.url.includes("register") ||
      request.url.includes("verify-otp") ||
      request.url.includes("resend-otp") ||
      request.url.includes("signup") ||
      request.url.includes("/job/browse") ||
      request.url.includes("https://geolocation-db.com/json/") ||
      request.url.includes("https://nominatim.openstreetmap.org/");

    if (isPublicAuthRoute && !request.url.includes("refresh-token")) {
      const clientIp = localStorage.getItem(environment.clientIpv4) || "";
      const clientMac = localStorage.getItem(environment.clientMac) || "";
      const headers: any = {
        clientip4: clientIp,
        clientmac: clientMac,
        versioncode: `${environment.versionCode}`,
        versionname: `${environment.versionName}`,
        platform: "web",
        version: "v4",
      };
      if (!(request.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
      }
      return request.clone({ setHeaders: headers });
    } else {
      const token = request.url.includes("refresh-token")
        ? localStorage.getItem(environment.refreshTokenKey)
        : localStorage.getItem(environment.accessTokenKey);

      const tokenKey = "authorization"; // both cases use authorization
      const clientIp = localStorage.getItem(environment.clientIpv4) || "";
      const clientMac = localStorage.getItem(environment.clientMac) || "";

      const headers: any = {
        clientip4: clientIp,
        clientmac: clientMac,
        versioncode: `${environment.versionCode}`,
        versionname: `${environment.versionName}`,
        platform: "web",
        version: "v4",
      };

      if (token) {
        headers[tokenKey] = `Bearer ${token}`;
      }

      // Add Content-Type only if body is not FormData
      if (!(request.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
      }

      return request.clone({ setHeaders: headers });
    }
  }




  refreshToken(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    console.log("Token refreshing...")
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);
      return this.service.refreshToken().pipe(
        switchMap((res) => {
          this.isRefreshing = false;
          if (res.response.code === 200) {
            localStorage.setItem(environment.accessTokenKey, res.data.accessToken);
            if (res.data.refreshToken) {
              localStorage.setItem(environment.refreshTokenKey, res.data.refreshToken);
            }
            this.refreshTokenSubject.next(res.data.accessToken);
            return next.handle(this.createHeaders(req));
          } else {
            this.store.dispatch(new Logout({ type: 'expired' }));
            return throwError(() => res);
          }
        }),
        catchError(error => {
          this.isRefreshing = false;
          this.store.dispatch(new Logout({ type: 'expired' }));
          return throwError(() => error);
        })
      );
    } else {
      return this.refreshTokenSubject.pipe(
        filter(token => token !== null),
        take(1),
        switchMap(token => next.handle(this.createHeaders(req)))
      );
    }
  }


  getClientIp() {
    return this.http.get<any>('https://geolocation-db.com/json/').subscribe(
      res => {
        console.log(res);
        if (res.IPv4) {
          localStorage.setItem(environment.clientIpv4, res.IPv4);
        } else {
          localStorage.setItem(environment.clientIpv4, 'unknown');
        }
      }
    );
  }
}
