import { GameComponent } from "../../../gamux";
import { BufferUtils } from "../../../shared/utils";
import {
  PlayerTransformer,
  CollectibleTransformer
} from "../../../shared/transformers";
import * as Events from "../../server-events";
import * as Messages from "../../../shared/messages";

export class CollectibleNetwork extends GameComponent {
  constructor(
    sendToRoom: (roomName: string, message: ArrayBuffer) => any,
    getSocketByPlayerId: (playerId: number) => WebSocket
  ) {
    super();
    this.addEventListener({
      type: Events.NOTIFY_COLLECTIBLE_CREATED,
      callback: (event: Events.NotifyCollectibleCreated) => {
        const message = BufferUtils.concat(
          Messages.ADD_COLLECTIBLE,
          CollectibleTransformer.encode(event.collectible)
        );
        sendToRoom(event.collectible.roomName, message);
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_COLLECTIBLE_OBTAINED,
      callback: (event: Events.NotifyCollectibleObtained) => {
        const message = BufferUtils.concat(
          Messages.OBTAIN_COLLECTIBLE,
          CollectibleTransformer.encodeProperty("id", event.collectible.id),
          PlayerTransformer.encodeProperty("id", event.obtainerId)
        );
        sendToRoom(event.collectible.roomName, message);
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_COLLECTIBLES_STORED,
      callback: (event: Events.NotifyCollectiblesStored) => {
        const message = BufferUtils.concat(
          Messages.STORE_COLLECTIBLES,
          PlayerTransformer.encodeProperty("id", event.playerId),
          CollectibleTransformer.encodeCollection(event.collectibles)
        );
        if (event.collectibles.length > 0) sendToRoom(event.roomName, message);
      }
    });
  }
}
