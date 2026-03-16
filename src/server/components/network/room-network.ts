import { GameComponent } from "../../../gamux";
import { RoomTransfomer } from "../../../shared/transformers";
import * as Events from "../../server-events";
import * as Messages from "../../../shared/messages";
import { each } from "async";
import { BufferUtils } from "../../../shared/utils";

export class RoomNetwork extends GameComponent {
  constructor(
    getSocketById: (id: number) => WebSocket,
    setSocketRoomName: (roomName: string, socket: WebSocket) => any
  ) {
    super();
    this.addEventListener({
      type: Events.SET_ROOM,
      callback: (event: Events.SetRoom) => {
        const socket = getSocketById(event.playerId);
        if (socket && socket.readyState === socket.OPEN) {
          socket.send(
            BufferUtils.concat(
              Messages.SET_ROOM,
              RoomTransfomer.encode(event.room)
            )
          );
          setSocketRoomName(event.room.name, socket);
        }
      }
    });
  }
}
