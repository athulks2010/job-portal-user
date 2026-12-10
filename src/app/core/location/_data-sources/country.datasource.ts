import { Store, select } from '@ngrx/store';
import { BaseDataSource } from '../../_base/crud';
import { AppState } from '../../reducers';
import { selectAllCountries } from '../_selectors/country.selectors';

export class CountriesDataSource extends BaseDataSource {
	constructor(private store: Store<AppState>) {
		super();

		this.store.pipe(
			select(selectAllCountries)
		).subscribe((country) => {
			this.entitySubject.next(country);
		});
	}
}
