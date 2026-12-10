// NGRX
import { Store, select } from '@ngrx/store';
// CRUD
import { BaseDataSource, QueryResultsModel } from '../../_base/crud';
// State
import { AppState } from '../../reducers';
import {
  selectAttributesInStore,
  selectAttributesPageLoading,
  selectAttributesShowInitWaitingMessage
} from '../_selectors/attribute.selectors';

export class AttributesDataSource extends BaseDataSource {
  constructor(private store: Store<AppState>) {
    super();

    this.loading$ = this.store.pipe(
      select(selectAttributesPageLoading)
    );

    this.isPreloadTextViewed$ = this.store.pipe(
      select(selectAttributesShowInitWaitingMessage)
    );

    this.store.pipe(
      select(selectAttributesInStore)
    ).subscribe((response: QueryResultsModel) => {
      this.entitySubject.next(response.items);
      this.paginatorTotalSubject.next(response.totalCount);
    });
  }
}
