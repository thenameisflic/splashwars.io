import { GameComponent } from "../../../gamux";
import * as Events from "../../server-events";
import * as Messages from "../../../shared/messages";
import { BufferUtils } from "../../../shared/utils";
import { CellTransformer } from "../../../shared/transformers";

export class ArenaNetwork extends GameComponent {
  constructor(sendToRoom: (roomName: string, message: ArrayBuffer) => any) {
    super();
    this.addEventListener({
      type: Events.SET_ARENA_STATUS,
      callback: (event: Events.SetArenaStatus) => {
        const message = BufferUtils.concat(
          Messages.SET_ARENA_STATUS,
          BufferUtils.toUint8(event.status)
        );
        sendToRoom(event.roomName, message);
      }
    });
    this.addEventListener({
      type: Events.SET_ARENA_WINNER_TEAM,
      callback: (event: Events.SetArenaWinnerTeam) => {
        const message = BufferUtils.concat(
          Messages.SET_ARENA_WINNER_TEAM,
          BufferUtils.toUint8(event.team)
        );
        sendToRoom(event.roomName, message);
      }
    });
  }
}
