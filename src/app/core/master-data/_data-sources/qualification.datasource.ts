// NGRX
import { Store, select } from '@ngrx/store';
// CRUD
import { BaseDataSource, QueryResultsModel } from '../../_base/crud';
// State
import { AppState } from '../../reducers';
import {
  selectQualificationsInStore,
  selectQualificationsPageLoading,
  selectQualificationsShowInitWaitingMessage
} from '../_selectors/qualification.selectors';

export class QualificationsDataSource extends BaseDataSource {
  constructor(private store: Store<AppState>) {
    super();

    this.loading$ = this.store.pipe(
      select(selectQualificationsPageLoading)
    );

    this.isPreloadTextViewed$ = this.store.pipe(
      select(selectQualificationsShowInitWaitingMessage)
    );

    this.store.pipe(
      select(selectQualificationsInStore)
    ).subscribe((response: QueryResultsModel) => {
      this.entitySubject.next(response.items);
      this.paginatorTotalSubject.next(response.totalCount);
    });
  }
}
