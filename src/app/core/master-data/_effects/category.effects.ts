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
import { CategoriesService } from '../_services/category.service';
// State
import { AppState } from '../../reducers';
import {
  CategoryActionTypes,
  CategoriesPageRequested,
  CategoriesPageLoaded,
  CategoriesActionToggleLoading,
  CategoriesPageToggleLoading
} from '../_actions/category.actions';

@Injectable()
export class CategoryEffects {
  showPageLoadingDistpatcher = new CategoriesPageToggleLoading({ isLoading: true });
  hidePageLoadingDistpatcher = new CategoriesPageToggleLoading({ isLoading: false });

  showActionLoadingDistpatcher = new CategoriesActionToggleLoading({ isLoading: true });
  hideActionLoadingDistpatcher = new CategoriesActionToggleLoading({ isLoading: false });

  loadCategoriesPage$ = createEffect(() => this.actions$
    .pipe(
      ofType<CategoriesPageRequested>(CategoryActionTypes.CategoriesPageRequested),
      debounceTime(50),
      distinctUntilChanged(),
      switchMap(({ payload }) => {
        this.store.dispatch(this.showPageLoadingDistpatcher);
        const requestToServer = this.service.getAllCategories(payload.page);
        const lastQuery = of(payload.page);
        return forkJoin([requestToServer, lastQuery]);
      }),
      map(response => {
        const result: QueryResultsModel = response[0];
        const lastQuery: QueryParamsModel = response[1];
        return new CategoriesPageLoaded({
          categories: result.items,
          totalCount: result.totalCount,
          page: lastQuery
        });
      }),
    ));

  constructor(
    private actions$: Actions,
    private service: CategoriesService,
    private store: Store<AppState>
  ) { }
}
