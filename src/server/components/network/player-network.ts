import { GameComponent } from "../../../gamux";
import * as Events from "../../server-events";
import * as Messages from "../../../shared/messages";
import { eachOf } from "async";
import { BufferUtils, TileUtils } from "../../../shared/utils";
import {
  PlayerTransformer,
  CellTransformer,
  DroneTransformer,
  CollectibleTransformer
} from "../../../shared/transformers";

export class PlayerNetwork extends GameComponent {
  constructor(
    sendToRoom: (roomName: string, buf: ArrayBuffer) => any,
    getSocketByPlayerId: (playerId: number) => WebSocket | null
  ) {
    super();
    this.addEventListener({
      type: Events.NOTIFY_PLAYER_CREATED,
      callback: (event: Events.NotifyPlayerCreatedEvent) => {
        const message = BufferUtils.concat(
          Messages.ADD_PLAYER,
          PlayerTransformer.encodeSerializable(event.player)
        );
        sendToRoom(event.player.roomName, message);

        const socket = getSocketByPlayerId(event.player.id);
        if (socket && socket.readyState === socket.OPEN) {
          socket.send(
            BufferUtils.concat(
              Messages.SET_ARENA_STATUS,
              BufferUtils.toUint8(event.arena.status)
            )
          );

          socket.send(
            BufferUtils.concat(
              Messages.SET_PLAY_SECTION_ID,
              BufferUtils.str2ab(event.player.playSectionId)
            )
          );

          eachOf(
            event.existingPlayers.filter(
              p => p.roomName === event.player.roomName
            ),
            (p, key: number) => {
              setTimeout(() => {
                if (event.player && p.id !== event.player.id)
                  socket.send(
                    BufferUtils.concat(
                      Messages.ADD_PLAYER,
                      PlayerTransformer.encodeSerializable(p)
                    )
                  );
              }, 10 * key);
            }
          );

          eachOf(
            event.drones.filter(d => d.roomName === event.player.roomName),
            (d, key: number) => {
              setTimeout(() => {
                socket.send(
                  BufferUtils.concat(
                    Messages.UPDATE_DRONE,
                    DroneTransformer.encode(d)
                  )
                );
              }, 10 * key);
            }
          );

          eachOf(
            event.collectibles.filter(
              c => c.roomName === event.player.roomName
            ),
            (collectible, key: number) => {
              setTimeout(() => {
                socket.send(
                  BufferUtils.concat(
                    Messages.ADD_COLLECTIBLE,
                    CollectibleTransformer.encode(collectible)
                  )
                );
              }, 10 * key);
            }
          );
        }
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_PLAYER_REMOVED,
      callback: (event: Events.NotifyPlayerRemovedEvent) => {
        const message = BufferUtils.concat(
          Messages.REMOVE_PLAYER,
          PlayerTransformer.encodeProperty("id", event.player.id)
        );
        sendToRoom(event.player.roomName, message);
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_PLAYER_UPDATED,
      callback: (event: Events.NotifyPlayerUpdatedEvent) => {
        const message = BufferUtils.concat(
          Messages.UPDATE_PLAYER,
          PlayerTransformer.encode(event.player)
        );
        sendToRoom(event.player.roomName, message);
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_PAINTED_AMOUNT_UPDATED,
      callback: (event: Events.NotifyPaintedAmountUpdated) => {
        const message = BufferUtils.concat(
          Messages.SET_PAINTED_AREA,
          BufferUtils.toUint8(event.amount)
        );
        const socket = getSocketByPlayerId(event.player.id);
        if (socket && socket.readyState === socket.OPEN) socket.send(message);
      }
    });

    this.addEventListener({
      type: Events.SET_USER_ID,
      callback: (event: Events.SetUserId) => {
        const message = BufferUtils.concat(
          Messages.SET_USER_ID,
          BufferUtils.str2ab(event.userId, 16)
        );
        const socket = getSocketByPlayerId(event.playerId);
        if (socket && socket.readyState === socket.OPEN) socket.send(message);
      }
    });

    this.addEventListener({
      type: Events.SET_SESSION_ID,
      callback: (event: Events.SetSessionId) => {
        const message = BufferUtils.concat(
          Messages.SET_SESSION_ID,
          BufferUtils.str2ab(event.sessionId, 16)
        );

        const socket = getSocketByPlayerId(event.playerId);
        if (socket && socket.readyState === socket.OPEN) socket.send(message);
      }
    });
  }
}
