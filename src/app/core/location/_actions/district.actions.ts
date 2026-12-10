
import { Action } from '@ngrx/store';

import { District } from '../_models/district.model';
import { State } from '../_models/state.model';


export enum DistrictActionTypes {
    DistrictsRequested = '[API] Districts Requested',
    DistrictsLoaded= '[API] Districts loaded',

}

export class DistrictsRequested implements Action{
    readonly type= DistrictActionTypes.DistrictsRequested;
    constructor(public payload :{stateId : State["_id"]}) { }
}

export class DistrictsLoaded implements Action{
    readonly type= DistrictActionTypes.DistrictsLoaded
    constructor(public payload :{district : District[]}) { }
}

export type DistrictAction = DistrictsRequested |
DistrictsLoaded