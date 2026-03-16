import * as Actions from "../actions";
import { OtherAction } from "../../../shared/actions";

export type RoomAction = Actions.SetRoomName | OtherAction;

export interface RoomState {
  roomName: string;
}

const initialState: RoomState = {
  roomName: window.location.pathname.split("/")[2]
};

export default (state = initialState, action: RoomAction): RoomState => {
  switch (action.type) {
    case Actions.SET_ROOM:
      return { ...state, roomName: action.roomName };
    default:
      return state;
  }
};
