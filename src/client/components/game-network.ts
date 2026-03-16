import * as Gamux from "../../gamux";
import * as Events from "../client-events";
import * as Messages from "../../shared/messages";
import { BufferUtils } from "../../shared/utils";
import { PlayerConnectionData } from "../../shared/entities";
import {
  PlayerTransformer,
  CellTransformer,
  ProjectileTransformer,
  ChatMessageTransformer,
  DroneTransformer,
  RankingTransformer,
  CollectibleTransformer,
  RoomTransfomer
} from "../../shared/transformers";
import * as extend from "extend";
const notie = require("../vendor/notie");

declare var ga: any;

interface AuthOptions {
  token: string;
}

export class GameNetwork extends Gamux.GameComponent {
  public socket: WebSocket;
  public messageQueue: ArrayBuffer[] = [];

  private playStart = 0;
  private lastPingTime = 0;
  private pingInterval = null;
  private maxPing = 0;
  private minPing = 9999;
  private averagePing = 0;

  constructor(
    host: string,
    port: string,
    socket: WebSocket,
    authOptions: AuthOptions
  ) {
    super();
    let url = host;
    if (port) url += `:${port}`;
    if (authOptions.token) url += `?token=${authOptions.token}`;
    if (socket) this.socket = socket;
    else {
      this.socket = new WebSocket(url);
      this.socket.binaryType = "arraybuffer";
    }

    this.playStart = Date.now();

    this.socket.onopen = () => {
      let i = this.messageQueue.length;
      while (i--) {
        this.socket.send(this.messageQueue[i]);
        this.messageQueue.splice(i, 1);
      }
    };

    this.socket.onclose = () => {
      notie.force(
        "error",
        "Your connection to the game was lost.",
        "Refresh",
        function() {
          window.location.reload(false);
        }
      );
    };

    this.socket.onmessage = message => {
      const messageType = new Uint8Array(message.data, 0, 1);
      if (BufferUtils.areEqual(messageType, Messages.ADD_PLAYER)) {
        let event: Events.NetworkPlayerReceivedEvent = {
          type: Events.NETWORK_PLAYER_RECEIVED,
          player: PlayerTransformer.decodeSerializable(message.data, 1)
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.SET_PLAYER_ID)) {
        let event: Events.NetworkPlayerIdReceivedEvent = {
          type: Events.NETWORK_PLAYER_ID_RECEIVED,
          playerId: PlayerTransformer.decodeProperty("id", message.data, 1)
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.SET_SESSION_ID)) {
        const event: Events.NetworkSessionIdReceived = {
          type: Events.NETWORK_SESSION_ID_RECEIVED,
          sessionId: BufferUtils.ab2str(message.data, 1)
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.REMOVE_PLAYER)) {
        let event: Events.NetworkPlayerRemovedEvent = {
          type: Events.NETWORK_PLAYER_REMOVED,
          playerId: PlayerTransformer.decodeProperty("id", message.data, 1)
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.UPDATE_PLAYER)) {
        const player = PlayerTransformer.decode(message.data, 1);
        let event: Events.NetworkPlayerUpdatedEvent = {
          type: Events.NETWORK_PLAYER_UPDATED,
          player
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.ADD_BULLET)) {
        let event: Events.NetworkBulletReceivedEvent = {
          type: Events.NETWORK_BULLET_RECEIVED,
          bullet: ProjectileTransformer.decode(message.data, 1)
        };
        this.emit(event);
      } else if (
        BufferUtils.areEqual(messageType, Messages.PROJECTILE_HIT_PLAYER)
      ) {
        let event: Events.NetworkProjectileHitEvent = {
          type: Events.NETWORK_PROJECTILE_HIT,
          playerId: PlayerTransformer.decodeProperty("id", message.data, 1),
          projectile: {
            ...ProjectileTransformer.decode(message.data, 3),
            roomName: ""
          }
        };
        this.emit(event);
      } else if (
        BufferUtils.areEqual(messageType, Messages.PROJECTILE_HIT_DRONE)
      ) {
        let event: Events.NetworkProjectileHitEvent = {
          type: Events.NETWORK_PROJECTILE_HIT,
          droneId: DroneTransformer.decodeProperty("id", message.data, 1),
          droneRotation: PlayerTransformer.decodeProperty(
            "rotation",
            message.data,
            3
          ),
          projectile: {
            ...ProjectileTransformer.decode(message.data, 5),
            roomName: ""
          }
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.ADD_CHAT_MESSAGE)) {
        const event: Events.NetworkChatMessageReceivedEvent = {
          type: Events.NETWORK_CHAT_MESSAGE_RECEIVED,
          message: ChatMessageTransformer.decode(message.data, 1)
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.UPDATE_DRONE)) {
        const event: Events.NetworkDroneUpdatedEvent = {
          type: Events.NETWORK_DRONE_UPDATED,
          drone: DroneTransformer.decode(message.data, 1)
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.DRONE_HIT_PLAYER)) {
        const event: Events.NetworkDroneHitPlayerEvent = {
          type: Events.NETWORK_DRONE_HIT_PLAYER,
          playerId: PlayerTransformer.decodeProperty("id", message.data, 1)
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.RANKING_UPDATED)) {
        const event: Events.NetworkRankingUpdatedEvent = {
          type: Events.NETWORK_RANKING_UPDATED,
          ranking: RankingTransformer.decodeArray(message.data, 1)
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.ADD_EXPLOSION)) {
        const event: Events.NetworkExplosionReceivedEvent = {
          type: Events.NETWORK_EXPLOSION_RECEIVED,
          explosion: ProjectileTransformer.decode(message.data, 1)
        };
        this.emit(event);
      } else if (BufferUtils.areEqual(messageType, Messages.PING)) {
        const timestamp = parseInt(BufferUtils.ab2str(message.data, 1));
        const ping = (timestamp - this.lastPingTime) * 2;
        if (ping > this.maxPing) this.maxPing = ping;
        if (ping < this.minPing) this.minPing = ping;
        this.averagePing =
          this.averagePing === 0
            ? ping
            : Math.floor((this.averagePing + ping) / 2);
      } else if (BufferUtils.areEqual(messageType, Messages.SET_PAINTED_AREA)) {
        const evt: Events.NetworkAccumulatedPaintUpdated = {
          type: Events.NETWORK_ACCUMULATED_PAINT_UPDATED,
          amount: BufferUtils.fromUint8(message.data, 1)
        };
        this.emit(evt);
      } else if (
        BufferUtils.areEqual(messageType, Messages.SET_PLAY_SECTION_ID)
      ) {
        const evt: Events.NetworkPlaySectionIdReceived = {
          type: Events.NETWORK_PLAY_SECTION_ID_RECEIVED,
          playSectionId: BufferUtils.ab2str(message.data, 1)
        };
        this.emit(evt);
      } else if (BufferUtils.areEqual(messageType, Messages.SET_USER_ID)) {
        const evt: Events.NetworkUserIdReceived = {
          type: Events.NETWORK_USER_ID_RECEIVED,
          userId: BufferUtils.ab2str(message.data, 1)
        };
        this.emit(evt);
      } else if (BufferUtils.areEqual(messageType, Messages.ADD_COLLECTIBLE)) {
        const evt: Events.NetworkCollectibleReceived = {
          type: Events.NETWORK_COLLECTIBLE_RECEIVED,
          collectible: CollectibleTransformer.decode(message.data, 1)
        };
        this.emit(evt);
      } else if (
        BufferUtils.areEqual(messageType, Messages.OBTAIN_COLLECTIBLE)
      ) {
        const evt: Events.NetworkCollectibleObtained = {
          type: Events.NETWORK_COLLECTIBLE_OBTAINED,
          collectibleId: CollectibleTransformer.decodeProperty(
            "id",
            message.data,
            1
          ),
          obtainerId: PlayerTransformer.decodeProperty("id", message.data, 2)
        };
        this.emit(evt);
      } else if (
        BufferUtils.areEqual(messageType, Messages.STORE_COLLECTIBLES)
      ) {
        const evt: Events.NetworkCollectiblesStored = {
          type: Events.NETWORK_COLLECTIBLES_STORED,
          playerId: PlayerTransformer.decodeProperty("id", message.data, 1),
          collectibles: CollectibleTransformer.decodeCollection(message.data, 2)
        };
        this.emit(evt);
      } else if (BufferUtils.areEqual(messageType, Messages.ADD_MEDAL)) {
        const evt: Events.NetworkMedalReceived = {
          type: Events.NETWORK_MEDAL_RECEIVED,
          medalId: BufferUtils.fromUint8(message.data, 1),
          userId: BufferUtils.ab2str(message.data, 2)
        };
        this.emit(evt);
      } else if (BufferUtils.areEqual(messageType, Messages.SET_SESSION_ID)) {
        const evt: Events.NetworkSessionIdReceived = {
          type: Events.NETWORK_SESSION_ID_RECEIVED,
          sessionId: BufferUtils.ab2str(message.data, 2)
        };
        this.emit(evt);
      } else if (BufferUtils.areEqual(messageType, Messages.SET_ARENA_STATUS)) {
        const status = BufferUtils.fromUint8(message.data, 1);
        const evt: Events.NetworkArenaStatusReceived = {
          type: Events.NETWORK_ARENA_STATUS_RECEIVED,
          status
        };
        this.emit(evt);
      } else if (
        BufferUtils.areEqual(messageType, Messages.SET_ARENA_WINNER_TEAM)
      ) {
        const team = BufferUtils.fromUint8(message.data, 1);
        const evt: Events.NetworkArenaWinnerTeamReceived = {
          type: Events.NETWORK_ARENA_WINNER_TEAM_RECEIVED,
          team
        };
        this.emit(evt);
      } else if (BufferUtils.areEqual(messageType, Messages.SET_ROOM)) {
        const room = RoomTransfomer.decode(message.data, 1);
        const event: Events.NetworkRoomReceived = {
          type: Events.NETWORK_ROOM_RECEIVED,
          room
        };
        this.emit(event);
      }
    };

    /*
        this.pingInterval = setInterval(() => {
            this.lastPingTime = Date.now();
            this.socket.send(Messages.PING);
        }, 10000);
        */

    this.addEventListener({
      type: Events.PRESSED_KEY,
      callback: (event: Events.PressedKeyEvent) => {
        this.socket.send(
          BufferUtils.concat(
            Messages.PRESSED_KEY,
            BufferUtils.toUint8(event.keyCode)
          )
        );
      }
    });

    this.addEventListener({
      type: Events.RELEASED_KEY,
      callback: (event: Events.ReleasedKeyEvent) => {
        this.socket.send(
          BufferUtils.concat(
            Messages.RELEASED_KEY,
            BufferUtils.toUint8(event.keyCode)
          )
        );
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_PLAYER_TYPED_MESSAGE,
      callback: (event: Events.NotifyPlayerTypedMessage) => {
        let message = BufferUtils.concat(
          Messages.ADD_CHAT_MESSAGE,
          ChatMessageTransformer.encode(event.message)
        );
        this.socket.send(message);
      }
    });

    this.addEventListener({
      type: Events.RESPAWN_PLAYER,
      callback: (event: Events.RespawnPlayerEvent) => {
        const message = BufferUtils.concat(
          Messages.CONNECT_PLAYER,
          BufferUtils.toUint8(event.connectionData.weaponId),
          BufferUtils.toUint8(event.connectionData.titleId),
          BufferUtils.str2ab(event.connectionData.shipId || "", 24),
          BufferUtils.str2ab(event.connectionData.userId || "", 24),
          BufferUtils.str2ab(event.connectionData.sessionId || "", 24),
          BufferUtils.str2ab(event.connectionData.roomName || "", 24),
          BufferUtils.toUint8(event.connectionData.team),
          PlayerTransformer.encodeProperty("name", event.connectionData.name)
        );
        ga && ga("send", "event", "Ship ID", event.connectionData.shipId);
        ga && ga("send", "event", "Weapon ID", event.connectionData.weaponId);
        if (this.socket.readyState === this.socket.OPEN)
          this.socket.send(message);
        else this.messageQueue.push(message);
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_PLAYER_LEFT_PAGE,
      callback: (event: Events.NotifyPlayerLeftPage) => {
        const message = BufferUtils.concat(
          Messages.REMOVE_PLAYER,
          PlayerTransformer.encodeProperty("id", event.playerId)
        );
        this.socket.send(message);
      }
    });
  }

  stop() {
    if (this.averagePing !== 0 && this.averagePing < 5000) {
      ga &&
        ga(
          "send",
          "event",
          "Game Performance",
          "averagePing",
          this.averagePing
        );
      ga && ga("send", "event", "Game Performance", "maxPing", this.maxPing);
    }
    const playSectionDuration = Date.now() - this.playStart;
    ga &&
      ga("send", "timing", "Play Section", "playDuration", playSectionDuration);
    this.pingInterval && clearInterval(this.pingInterval);
  }
}
