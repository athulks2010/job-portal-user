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
import { AttributesService } from '../_services/attribute.service';
// State
import { AppState } from '../../reducers';
import {
  AttributeActionTypes,
  AttributesPageRequested,
  AttributesPageLoaded,
  AttributesActionToggleLoading,
  AttributesPageToggleLoading
} from '../_actions/attribute.actions';

@Injectable()
export class AttributeEffects {
  showPageLoadingDistpatcher = new AttributesPageToggleLoading({ isLoading: true });
  hidePageLoadingDistpatcher = new AttributesPageToggleLoading({ isLoading: false });

  showActionLoadingDistpatcher = new AttributesActionToggleLoading({ isLoading: true });
  hideActionLoadingDistpatcher = new AttributesActionToggleLoading({ isLoading: false });

  loadAttributesPage$ = createEffect(() => this.actions$
    .pipe(
      ofType<AttributesPageRequested>(AttributeActionTypes.AttributesPageRequested),
      debounceTime(50),
      distinctUntilChanged(),
      switchMap(({ payload }) => {
        this.store.dispatch(this.showPageLoadingDistpatcher);
        const requestToServer = this.service.getAllAttributes(payload.page);
        const lastQuery = of(payload.page);
        return forkJoin([requestToServer, lastQuery]);
      }),
      map(response => {
        const result: QueryResultsModel = response[0];
        const lastQuery: QueryParamsModel = response[1];
        return new AttributesPageLoaded({
          attributes: result.items,
          totalCount: result.totalCount,
          page: lastQuery
        });
      }),
    ));

  constructor(
    private actions$: Actions,
    private service: AttributesService,
    private store: Store<AppState>
  ) { }
}
