import { SetPlayerIdAction, OtherAction, SET_PLAYER_ID } from "../actions";

type PlayerAction = SetPlayerIdAction | OtherAction;

export default function playerId(
  state: number = 0,
  action: PlayerAction = OtherAction
) {
  switch (action.type) {
    case SET_PLAYER_ID: {
      return action.playerId;
    }
    default:
      return state;
  }
}
