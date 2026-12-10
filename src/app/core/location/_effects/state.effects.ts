import { Injectable } from '@angular/core';

import { map, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import {
    StateActionTypes,
    StatesRequested,
    StatesLoaded,
} from '../_actions/state.actions';

import { StatesService } from '../_services/state.service';

@Injectable()
export class StateEffects {

    constructor(
        private actions$: Actions,
        private service: StatesService
    ) {}

    loadStates$ = createEffect(() => this.actions$
        .pipe(
            ofType<StatesRequested>(StateActionTypes.StatesRequested),
            debounceTime(50),
            distinctUntilChanged(),
            switchMap(({payload}) => {
                return this.service.getStates(payload.countryId);
            }),
            map(response => {
                return new StatesLoaded({
                    state: response.data.items,
                });
            })
        )
    );
}