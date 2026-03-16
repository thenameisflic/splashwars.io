import { GameComponent } from "../../../gamux";
import { BufferUtils } from "../../../shared/utils";
import {
  PlayerTransformer,
  DroneTransformer
} from "../../../shared/transformers";
import * as Events from "../../server-events";
import * as Messages from "../../../shared/messages";

export class DroneNetwork extends GameComponent {
  constructor(sendToRoom: (roomName: string, message: ArrayBuffer) => any) {
    super();
    this.addEventListener({
      type: Events.NOTIFY_DRONE_UPDATED,
      callback: (event: Events.NotifyDroneUpdatedEvent) => {
        const message = BufferUtils.concat(
          Messages.UPDATE_DRONE,
          DroneTransformer.encode(event.drone)
        );
        sendToRoom(event.drone.roomName, message);
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_DRONE_HIT_PLAYER,
      callback: (event: Events.NotifyDroneHitPlayer) => {
        const message = BufferUtils.concat(
          Messages.DRONE_HIT_PLAYER,
          PlayerTransformer.encodeProperty("id", event.player.id)
        );
        sendToRoom(event.drone.roomName, message);
      }
    });
  }
}
