import { Injectable } from '@angular/core';

import { map, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import {
    CountryActionTypes,
    CountriesRequested,
    CountriesLoaded,
} from '../_actions/country.actions';

import { CountriesService } from '../_services/country.service';

@Injectable()
export class CountryEffects {

    constructor(
        private actions$: Actions,
        private service: CountriesService
    ) {}

    loadCountries$ = createEffect(() => this.actions$
        .pipe(
            ofType<CountriesRequested>(CountryActionTypes.CountriesRequested),
            debounceTime(50),
            distinctUntilChanged(),
            switchMap(() => {
                return this.service.getCountries();
            }),
            map(response => {
                return new CountriesLoaded({
                    country: response.data.items,
                });
            })
        )
    );
}
