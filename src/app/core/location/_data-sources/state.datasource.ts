import { Store, select } from '@ngrx/store';
import { BaseDataSource } from '../../_base/crud';
import { AppState } from '../../reducers';
import { selectAllStates } from '../_selectors/state.selectors';

export class StatesDataSource extends BaseDataSource {
    constructor(private store: Store<AppState>) {
        super();

        this.store.pipe(
            select(selectAllStates)
        ).subscribe((state) => {
            this.entitySubject.next(state);
        });
    }
}
