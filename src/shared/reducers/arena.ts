import { ArenaStatus } from "../enums";
import * as Actions from "../actions";
import { IdentifiableArena } from "../entities";
import { GameConfig } from "../../../game-config";

type ArenaAction =
  | Actions.SetArenaStatusAction
  | Actions.SetArenaIdAction
  | Actions.OtherAction;

const initialState: IdentifiableArena[] = GameConfig.rooms.map(room => ({
  status: ArenaStatus.DEACTIVATED,
  _id: "",
  createdAt: new Date(),
  roomName: room.name
}));

export default function arena(
  state = initialState,
  action: ArenaAction
): IdentifiableArena[] {
  switch (action.type) {
    case Actions.SET_ARENA_STATUS:
      return state.map(
        arena =>
          arena.roomName === action.roomName
            ? { ...arena, status: action.status }
            : arena
      );
    case Actions.SET_ARENA_ID:
      return state.map(
        arena =>
          arena.roomName === action.roomName
            ? { ...arena, _id: action.id }
            : arena
      );
    default:
      return state;
  }
}
