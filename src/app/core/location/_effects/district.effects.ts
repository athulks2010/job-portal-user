import { Injectable } from '@angular/core';

import { map, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import {
    DistrictActionTypes,
    DistrictsRequested,
    DistrictsLoaded,
} from '../_actions/district.actions';

import { DistrictsService } from '../_services/district.service';

@Injectable()
export class DistrictEffects {

    constructor(
        private actions$: Actions,
        private service: DistrictsService
    ) {}

    loadDistricts$ = createEffect(() => this.actions$
        .pipe(
            ofType<DistrictsRequested>(DistrictActionTypes.DistrictsRequested),
            debounceTime(50),
            distinctUntilChanged(),
            switchMap(({payload}) => {
                return this.service.getDistricts(payload.stateId);
            }),
            map(response => {
                return new DistrictsLoaded({
                    district: response.data.items,
                });
            })
        )
    );
}