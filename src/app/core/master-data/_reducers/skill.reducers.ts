import { createFeatureSelector } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { SkillActions, SkillActionTypes } from '../_actions/skill.actions';
import { QueryParamsModel } from '../../_base/crud';
import { Skill } from '../_models/skill.model';

export interface SkillsState extends EntityState<Skill> {
  listLoading: boolean;
  actionsloading: boolean;
  totalCount: number;
  lastCreatedSkillId?: string;
  lastQuery: QueryParamsModel;
  showInitWaitingMessage: boolean;
}

export const adapter: EntityAdapter<Skill> = createEntityAdapter({
  selectId: (skill: Skill) => skill._id ?? ''
});

export const initialSkillsState: SkillsState = adapter.getInitialState({
  listLoading: false,
  actionsloading: false,
  totalCount: 0,
  lastQuery: new QueryParamsModel(),
  lastCreatedSkillId: undefined,
  showInitWaitingMessage: true
});

export function skillsReducer(
  state = initialSkillsState,
  action: SkillActions
): SkillsState {
  switch (action.type) {
    case SkillActionTypes.SkillsPageToggleLoading:
      return {
        ...state,
        listLoading: action.payload.isLoading,
        lastCreatedSkillId: undefined
      };
    case SkillActionTypes.SkillsActionToggleLoading:
      return {
        ...state,
        actionsloading: action.payload.isLoading
      };
    case SkillActionTypes.SkillsPageCancelled:
      return {
        ...state,
        listLoading: false,
        lastQuery: new QueryParamsModel()
      };
    case SkillActionTypes.SkillsPageLoaded: {
      return adapter.setAll(action.payload.skills, {
        ...initialSkillsState,
        totalCount: action.payload.totalCount,
        lastQuery: action.payload.page,
        listLoading: false,
        showInitWaitingMessage: false
      });
    }
    default:
      return state;
  }
}

export const getSkillState = createFeatureSelector<SkillsState>('skills');

export const { selectAll, selectEntities, selectIds, selectTotal } =
  adapter.getSelectors();
