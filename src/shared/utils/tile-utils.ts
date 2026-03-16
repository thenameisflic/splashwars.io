import { GameConfig } from "../../../game-config";
import { distance } from "../../shared/utils";

const rowCount = GameConfig.level.height / GameConfig.level.tileheight;
const colCount = GameConfig.level.width / GameConfig.level.tilewidth;

export class TileUtils {
  static getRow(index: number) {
    return Math.floor(index / colCount);
  }
  
  static getColumn(index: number) {
    return index % colCount;
  }

  static getIndex(row: number, col: number) {
    return row * colCount + col;
  }

  static getColumnFromWorld(x: number) {
    x = x - 1 >= 0 ? x - 1 : x; // assures the rightmost cell works
    return Math.floor(x / GameConfig.level.tilewidth);
  }

  static getRowFromWorld(y: number) {
    y = y - 1 >= 0 ? y - 1 : y; // assures the bottom cells work
    return Math.floor(y / GameConfig.level.tileheight);
  }

  static isInArena(cellId: number) {
    const x = TileUtils.getColumn(cellId) * GameConfig.level.tilewidth;
    const y = TileUtils.getRow(cellId) * GameConfig.level.tileheight;
    return distance(x, y, GameConfig.level.width / 2, GameConfig.level.height / 2) < GameConfig.arena.radius;
  }
}
