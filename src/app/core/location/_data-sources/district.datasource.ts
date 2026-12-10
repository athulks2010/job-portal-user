import { Store, select } from '@ngrx/store';
import { BaseDataSource } from '../../_base/crud';
import { AppState } from '../../reducers';
import { selectAllDistricts } from '../_selectors/district.selectors';

export class DistrictsDataSource extends BaseDataSource {
    constructor(private store: Store<AppState>) {
        super();

        this.store.pipe(
            select(selectAllDistricts)
        ).subscribe((district) => {
            this.entitySubject.next(district);
        });
    }
}
