import { Team } from "../enums";
import { Cell, SerializablePlayer } from "../entities";
import { TileUtils } from "../utils";
import { GameConfig } from "../../../game-config";
import * as Actions from "../actions";
import * as SAT from "sat";
import * as extend from "extend";

type CellAction =
  | Actions.UpdateCellAction
  | Actions.UpdateAllCellsAction
  | Actions.OtherAction;

const initialState: Cell[] = [];
const tileamount =
  GameConfig.level.width /
  GameConfig.level.tilewidth *
  GameConfig.level.height /
  GameConfig.level.tileheight;
GameConfig.rooms.forEach(room => {
  for (let i = 0; i < tileamount; i++) {
    initialState.push({
      id: i,
      team: Team.NONE,
      playerId: 0,
      roomName: room.name
    });
  }
});

function cell(state: Cell, action: CellAction) {
  switch (action.type) {
    case Actions.UPDATE_CELL:
      return {
        id: state.id,
        team: action.cell.team,
        playerId: action.cell.playerId,
        roomName: state.roomName
      };
    default:
      return state;
  }
}

export default function cells(
  state: Cell[] = initialState,
  action: CellAction
): Cell[] {
  switch (action.type) {
    case Actions.UPDATE_CELL:
      if (!state[action.cell.id]) return state;
      const roomOffset =
        tileamount *
        GameConfig.rooms.findIndex(r => r.name === action.cell.roomName);
      return state
        .slice(0, action.cell.id + roomOffset)
        .concat([cell(state[action.cell.id + roomOffset], action)])
        .concat(state.slice(action.cell.id + 1 + roomOffset, state.length));
    case Actions.UPDATE_ALL_CELLS:
      return state.map(c => ({ ...c, team: action.team }));
    default:
      return state;
  }
}
