import { Injectable } from '@angular/core';
import { map, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { of, forkJoin } from 'rxjs';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { QueryResultsModel, QueryParamsModel } from '../../_base/crud';
import { SkillsService } from '../_services/skill.service';
import { AppState } from '../../reducers';
import {
  SkillActionTypes,
  SkillsPageRequested,
  SkillsPageLoaded,
  SkillsActionToggleLoading,
  SkillsPageToggleLoading
} from '../_actions/skill.actions';

@Injectable()
export class SkillEffects {
  showPageLoadingDistpatcher = new SkillsPageToggleLoading({ isLoading: true });
  hidePageLoadingDistpatcher = new SkillsPageToggleLoading({ isLoading: false });

  showActionLoadingDistpatcher = new SkillsActionToggleLoading({ isLoading: true });
  hideActionLoadingDistpatcher = new SkillsActionToggleLoading({ isLoading: false });

  loadSkillsPage$ = createEffect(() =>
    this.actions$.pipe(
      ofType<SkillsPageRequested>(SkillActionTypes.SkillsPageRequested),
      debounceTime(50),
      distinctUntilChanged(),
      switchMap(({ payload }) => {
        this.store.dispatch(this.showPageLoadingDistpatcher);
        const requestToServer = this.service.getAllSkills(payload.page);
        const lastQuery = of(payload.page);
        return forkJoin([requestToServer, lastQuery]);
      }),
      map(response => {
        const result: QueryResultsModel = response[0];
        const lastQuery: QueryParamsModel = response[1];
        return new SkillsPageLoaded({
          skills: result.items,
          totalCount: result.totalCount,
          page: lastQuery
        });
      })
    )
  );

  constructor(
    private actions$: Actions,
    private service: SkillsService,
    private store: Store<AppState>
  ) {}
}
