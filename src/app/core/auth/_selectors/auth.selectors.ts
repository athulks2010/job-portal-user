// NGRX
import { createSelector } from '@ngrx/store';
import { Module } from '../_models/module.model';

export const selectAuthState = state => state.auth;

export const isLoggedIn = createSelector(
    selectAuthState,
    auth => auth.loggedIn
);

export const isLoggedOut = createSelector(
    isLoggedIn,
    loggedIn => !loggedIn
);


export const currentAuthToken = createSelector(
    selectAuthState,
    auth => auth.authToken
);

export const isUserLoaded = createSelector(
    selectAuthState,
    auth => auth.isUserLoaded
);

export const currentUser = createSelector(
    selectAuthState,
    auth => auth.user
);

export const currentUserRoleIds = createSelector(
    currentUser,
    user => {
        if (!user) {
            return [];
        }
        return [user.role._id];
    }
);
export const checkHasUserPermission = (moduleName: string) => createSelector(
    currentUserModules,
    (allModules: Module[]) => {
        return allModules.some(module => module.module === moduleName);
    }
);

export const checkHasUserPermissions = (moduleNames: string[]) => createSelector(
  currentUserModules,
  (allModules: Module[]) => {
    return allModules.some(module => moduleNames.some(name => (module.module === name || (module.module + 'View' === name && module.operations.view) || (module.module + 'Edit' === name && module.operations.edit) || (module.module + 'Delete' === name && module.operations.delete))));
  }
);
export const currentUserModules = createSelector(
  selectAuthState,
  auth => auth.allModules
);
