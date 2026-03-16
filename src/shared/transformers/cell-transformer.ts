import { Cell } from "../entities";
import { BufferUtils } from "../utils";
import { PlayerTransformer } from "./";

export class CellTransformer {
  static encode(cell: Cell): ArrayBuffer {
    const id = BufferUtils.toUint16(cell.id);
    const playerId = PlayerTransformer.encodeProperty("id", cell.playerId);
    const team = BufferUtils.toUint8(cell.team);

    return BufferUtils.concat(id, playerId, team);
  }
}
