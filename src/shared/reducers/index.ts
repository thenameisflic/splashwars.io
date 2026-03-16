import { combineReducers } from "../../gamux";
import players from "./players";
import cells from "./cells";
import bullets from "./bullets";
import playerId from "./playerId";
import messages from "./messages";
import drones from "./drones";
import explosions from "./explosions";
import collectibles from "./collectibles";
import arena from "./arena";
import { ServerGameState } from "../entities";

export default combineReducers<ServerGameState>({
  players,
  playerId,
  cells,
  bullets,
  messages,
  drones,
  explosions,
  collectibles,
  arena
});
