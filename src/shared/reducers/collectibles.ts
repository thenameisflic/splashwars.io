import { SerializablePlayer, SerializableCollectible } from "../entities";
import * as Actions from "../actions";
import { GameConfig } from "../../../game-config";
import { Circle, Box, Vector, Response, pointInPolygon } from "sat";

type CollectibleAction =
  | Actions.WorldStepAction
  | Actions.AddCollectible
  | Actions.ObtainCollectible
  | Actions.OtherAction;

export default function collectibles(
  state: SerializableCollectible[] = [],
  action: CollectibleAction
): SerializableCollectible[] {
  switch (action.type) {
    case Actions.ADD_COLLECTIBLE:
      return [...state, { ...action.collectible, collidingWith: 0 }];
    case Actions.OBTAIN_COLLECTIBLE:
      return state.filter(c => c.id !== action.collectibleId);
    case Actions.WORLD_STEP:
      return state.map(collectible => {
        const collidedPlayer = getCollision(collectible, action.players);
        if (collidedPlayer) collectible.collidingWith = collidedPlayer.id;
        else collectible.collidingWith = 0;
        return collectible;
      });
    default:
      return state;
  }
}

function getCollision(
  collectible: SerializableCollectible,
  players: SerializablePlayer[]
): SerializablePlayer | null {
  const collPos = new Vector(
    collectible.position.x + GameConfig.collectible.width / 2,
    collectible.position.y + GameConfig.collectible.height / 2
  );
  for (let i = 0; i < players.length; i++) {
    const player = players[i];
    const width = GameConfig.tank.width;
    const height = GameConfig.tank.height;
    const playerBox = new Box(
      new Vector(player.position.x, player.position.y),
      width,
      height
    ).toPolygon();
    if (pointInPolygon(collPos, playerBox)) return player;
  }
  return null;
}
