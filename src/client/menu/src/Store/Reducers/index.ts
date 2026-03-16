import { combineReducers } from "redux";

import posts, { State as PostsState } from "./Posts";
import auth, { State as AuthState } from "./Auth";
import garage, { State as GarageState } from "./Garage";
import menu, { State as MenuState } from "./Menu";

export interface State {
  posts: PostsState;
  auth: AuthState;
  garage: GarageState;
  menu: MenuState;
}
export default combineReducers<State>({ posts, auth, garage, menu });
