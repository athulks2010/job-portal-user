// Angular
import { Injectable } from '@angular/core';
// RxJS
import { map, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { of, forkJoin } from 'rxjs';
// NGRX
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
// CRUD
import { QueryResultsModel, QueryParamsModel } from '../../_base/crud';
// Services
import { QualificationsService } from '../_services/qualification.service';
// State
import { AppState } from '../../reducers';
import {
  QualificationActionTypes,
  QualificationsPageRequested,
  QualificationsPageLoaded,
  QualificationsActionToggleLoading,
  QualificationsPageToggleLoading
} from '../_actions/qualification.actions';

@Injectable()
export class QualificationEffects {
  showPageLoadingDistpatcher = new QualificationsPageToggleLoading({ isLoading: true });
  hidePageLoadingDistpatcher = new QualificationsPageToggleLoading({ isLoading: false });

  showActionLoadingDistpatcher = new QualificationsActionToggleLoading({ isLoading: true });
  hideActionLoadingDistpatcher = new QualificationsActionToggleLoading({ isLoading: false });

  loadQualificationsPage$ = createEffect(() => this.actions$
    .pipe(
      ofType<QualificationsPageRequested>(QualificationActionTypes.QualificationsPageRequested),
      debounceTime(50),
      distinctUntilChanged(),
      switchMap(({ payload }) => {
        this.store.dispatch(this.showPageLoadingDistpatcher);
        const requestToServer = this.service.getAllQualifications(payload.page);
        const lastQuery = of(payload.page);
        return forkJoin([requestToServer, lastQuery]);
      }),
      map(response => {
        const result: QueryResultsModel = response[0];
        const lastQuery: QueryParamsModel = response[1];
        return new QualificationsPageLoaded({
          qualifications: result.items,
          totalCount: result.totalCount,
          page: lastQuery
        });
      }),
    ));

  constructor(
    private actions$: Actions,
    private service: QualificationsService,
    private store: Store<AppState>
  ) { }
}
