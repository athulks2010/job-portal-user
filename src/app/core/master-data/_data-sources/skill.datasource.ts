import { Store, select } from '@ngrx/store';
import { BaseDataSource, QueryResultsModel } from '../../_base/crud';
import { AppState } from '../../reducers';
import {
  selectSkillsInStore,
  selectSkillsPageLoading,
  selectSkillsShowInitWaitingMessage
} from '../_selectors/skill.selectors';

export class SkillsDataSource extends BaseDataSource {
  constructor(private store: Store<AppState>) {
    super();

    this.loading$ = this.store.pipe(select(selectSkillsPageLoading));

    this.isPreloadTextViewed$ = this.store.pipe(
      select(selectSkillsShowInitWaitingMessage)
    );

    this.store.pipe(select(selectSkillsInStore)).subscribe((response: QueryResultsModel) => {
      this.entitySubject.next(response.items);
      this.paginatorTotalSubject.next(response.totalCount);
    });
  }
}
