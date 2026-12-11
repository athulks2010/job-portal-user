// Actions
import { AuthActions, AuthActionTypes } from '../_actions/auth.actions';
// Models
import { User } from '../_models/user.model';
import { Module } from '../_models/module.model';
import { Partner } from '../_models/partner.model';
import { environment } from '../../../../environments/environment';

export interface AuthState {
  loggedIn: boolean;
  accessToken: string;
  user: User;
  partner: Partner;
  allModules: Module[],
  isUserLoaded: boolean;
}

/** Read persisted session so reload does not start as logged-out. */
function readStoredAccessToken(): string | undefined {
  try {
    return localStorage.getItem(environment.accessTokenKey) || undefined;
  } catch {
    return undefined;
  }
}

function readStoredUser(): User | undefined {
  try {
    const raw = localStorage.getItem(environment.userSession);
    return raw ? JSON.parse(raw) as User : undefined;
  } catch {
    return undefined;
  }
}

const storedToken = readStoredAccessToken();
const storedUser = storedToken ? readStoredUser() : undefined;

export const initialAuthState: AuthState = {
  loggedIn: !!storedToken,
  accessToken: storedToken,
  user: storedUser,
  partner: undefined,
  allModules: storedUser?.role?.modules || [],
  isUserLoaded: !!storedUser
};

export function authReducer(state = initialAuthState, action: AuthActions): AuthState {
  switch (action.type) {
    case AuthActionTypes.Login: {
      const _token: string = action.payload.accessToken;
      // Keep any cached user/modules so a page reload does not look logged-out
      // while getUserByToken refreshes the profile.
      return {
        ...state,
        loggedIn: true,
        accessToken: _token
      };
    }

    case AuthActionTypes.Logout:
      return {
        loggedIn: false,
        accessToken: undefined,
        user: undefined,
        partner: undefined,
        allModules: [],
        isUserLoaded: false
      };

    case AuthActionTypes.UserLoad: {
      const _user: User = action.payload.user;
      return {
        ...state,
        user: _user,
        isUserLoaded: true
      };
    }

    case AuthActionTypes.PartnerLoad: {
      const _partner: Partner = action.payload.partner;
      console.log(state)
      return {
          ...state,
          partner: _partner
      };
    }

    case AuthActionTypes.UserModuleLoad: {
      const _allModules: Module[] = action.payload.allModules;
      return {
        ...state,
        allModules: _allModules
      };
    }

    default:
      return state;
  }
}
