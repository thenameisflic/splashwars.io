import { ClientLoginStatus, Team } from "../../../../../shared/enums";
import { UnauthenticatedUser, User } from "../../../../../shared/entities";
import { GameConfig } from "../../../../../../game-config";

export interface LocalSettings {
  name: string;
  weaponId: number;
  shipId: string;
  titleId: number;
  roomName: string;
  team: Team;
}

interface AuthData {
  status: ClientLoginStatus;
  loading: boolean;
  localSettings: LocalSettings;
}

interface AnonymousAuthData extends AuthData {
  status: "ANONYMOUS";
  userId: string;
  user: UnauthenticatedUser;
}

interface UnknownAuthData extends AuthData {
  status: "UNKNOWN";
}

interface LoggedInAuthData extends AuthData {
  status: "LOGGED_IN";
  token: string;
  userId: string;
  user: User;
}

export type State = AnonymousAuthData | UnknownAuthData | LoggedInAuthData;

const initialState: State = {
  loading: false,
  status: ClientLoginStatus.UNKNOWN,
  localSettings: {
    weaponId: GameConfig.weapons[0].id,
    shipId: "",
    name: "",
    titleId: GameConfig.titles[0].id,
    roomName: GameConfig.rooms[0].name,
    team: 0
  }
};

export default (state = initialState, action: any) => {
  switch (action.type) {
    case "LOAD_USER_REQUEST":
      return { ...state, loading: true };
    case "LOAD_USER_SUCCESS":
      return {
        ...state,
        status: action.status,
        user: action.user,
        userId: action.userId,
        token: action.token,
        localSettings: { ...state.localSettings, ...action.user.settings }
      };
    case "LOAD_USER_FINISH":
      return { ...state, loading: false };
    case "UPDATE_USER":
      return { ...state, user: action.user };
    case "DISCARD_ITEM_SUCCESS":
      return {
        ...state,
        user: { ...(<any>state).user, collectibles: action.collectibles }
      };
    case "DISCARD_SHIP_SUCCESS":
      return {
        ...state,
        localSettings: {
          ...state.localSettings,
          shipId:
            action.ship._id === state.localSettings.shipId
              ? ""
              : state.localSettings.shipId
        }
      };
    case "CRAFT_SHIP_SUCCESS":
      return {
        ...state,
        user: {
          ...(<any>state).user,
          collectibles: action.collectibles
        }
      };
    case "SIGNUP_SUCCESS":
      return {
        ...state,
        user: action.user,
        token: action.token,
        status: ClientLoginStatus.LOGGED_IN
      };
    case "UPDATE_SETTINGS_REQUEST":
      return {
        ...state,
        localSettings: {
          ...state.localSettings,
          ...action.settings
        }
      };
    default:
      return state;
  }
};
