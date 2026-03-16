import { GameConfig } from "../../game-config";
import * as Actions from "./actions";
import { PlayerStatusFlag, SourceType, DroneStatusFlag } from "./enums";
import {
  SerializablePlayer,
  Drone,
  SerializableDrone,
  Explosion,
  SerializableExplosion
} from "./entities";
import { TileUtils } from "./utils";
import { Vector } from "sat";

const levelHeight = GameConfig.level.height;
const levelWidth = GameConfig.level.width;
const tileWidth = GameConfig.level.tilewidth;
const tileHeight = GameConfig.level.tileheight;
const totalRows = GameConfig.level.height / GameConfig.level.tileheight;
const totalColumns = GameConfig.level.width / GameConfig.level.tilewidth;

export function playerWatch(store: any, p: SerializablePlayer) {
  const xs: number[] = [];
  const ys: number[] = [];

  const cx = p.position.x + GameConfig.tank.width / 2;
  const cy = p.position.y + GameConfig.tank.height / 2;
  xs.push(cx);
  ys.push(cy);

  if (p.statusMask.has(PlayerStatusFlag.SHIELDED)) {
    const cLeft = new Vector(cx, cy);
    const left = new Vector(GameConfig.shield.effectRadius, 0);
    left.rotate((p.rotation + 135) * (Math.PI / 180));
    const destLeft = cLeft.add(left);
    xs.push(destLeft.x);
    ys.push(destLeft.y);

    const cRight = new Vector(cx, cy);
    const right = new Vector(GameConfig.shield.effectRadius, 0);
    right.rotate(((p.rotation + 315) % 360) * (Math.PI / 180));
    const destRight = cRight.add(right);
    xs.push(destRight.x);
    ys.push(destRight.y);
  }

  for (let i = 0; i < xs.length; i++) {
    const x = xs[i];
    const y = ys[i];

    const playerRow = TileUtils.getRowFromWorld(y);
    const playerCol = TileUtils.getColumnFromWorld(x);

    const cellId = TileUtils.getIndex(playerRow, playerCol);

    if (cellId < 0 || cellId >= totalRows * totalColumns) return;
    if (store.getState().cells[cellId].team === p.team) return;
    if (p.statusMask.has(PlayerStatusFlag.SPED_UP)) return;
    const increaseAccPaint: Actions.IncreasePlayerAccumulatedPaint = {
      type: Actions.INCREASE_PLAYER_ACCUMULATED_PAINT,
      amount: 1,
      playerId: p.id
    };
    store.dispatch(increaseAccPaint);

    const paintCellAction: Actions.UpdateCellAction = {
      type: Actions.UPDATE_CELL,
      cell: {
        id: cellId,
        team: p.team,
        playerId: p.id,
        roomName: p.roomName
      }
    };
    store.dispatch(paintCellAction);
  }
}

export function droneWatch(store: any, d: SerializableDrone) {
  if (d.statusMask.has(DroneStatusFlag.EXPLOSIVE)) return;
  const droneCol = TileUtils.getColumnFromWorld(
    d.position.x + GameConfig.drone.width / 2
  );
  const droneRow = TileUtils.getRowFromWorld(
    d.position.y + GameConfig.drone.height / 2
  );
  const cellId = TileUtils.getIndex(droneRow, droneCol);
  const cell = store.getState().cells[cellId];
  if (droneRow >= totalRows || droneCol >= totalColumns) return;
  if (cellId >= levelHeight / tileHeight * levelWidth / tileWidth) return;
  if (cell && cell.team === d.team) return;
  let paintCellAction: Actions.UpdateCellAction = {
    type: Actions.UPDATE_CELL,
    cell: {
      id: cellId,
      team: d.team,
      playerId: d.playerId,
      roomName: d.roomName
    }
  };
  store.dispatch(paintCellAction);
}

export function explosionWatch(store: any, e: SerializableExplosion) {
  if (e.time > 0.5) return;
  const col = TileUtils.getColumnFromWorld(e.position.x);
  const row = TileUtils.getRowFromWorld(e.position.y);
  const cellId = TileUtils.getIndex(row, col);
  const cell = store.getState().cells[cellId];
  if (cellId < 0 || cellId >= levelHeight / tileHeight * levelWidth / tileWidth)
    return;
  if (store.getState().cells[cellId].team === e.team) return;
  let paintCellAction: Actions.UpdateCellAction = {
    type: Actions.UPDATE_CELL,
    cell: {
      id: cellId,
      team: e.team,
      playerId: e.sourceType === SourceType.PLAYER ? e.sourceId : 0,
      roomName: e.roomName
    }
  };
  store.dispatch(paintCellAction);
}
