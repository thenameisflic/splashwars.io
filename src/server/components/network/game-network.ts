import * as url from "url";
import * as querystring from "querystring";
import * as Gamux from "../../../gamux";
import * as Http from "http";
import * as WebSocket from "uws";
import * as Messages from "../../../shared/messages";
import * as Events from "../../server-events";
import * as pinoLogger from "pino";
const pino = pinoLogger();
import * as async from "async";
import { IdStore } from "../../stores/id-store";
import { Team, PlayerStatusFlag } from "../../../shared/enums";
import { PlayerStatusMask } from "../../../shared/masks";
import { BufferUtils } from "../../../shared/utils";
import { GameConfig } from "../../../../game-config";
import {
  CollectibleNetwork,
  PlayerNetwork,
  ChatNetwork,
  DroneNetwork,
  RankingNetwork,
  ProjectileNetwork,
  MedalNetwork,
  ArenaNetwork,
  RoomNetwork
} from "./";
import {
  PlayerTransformer,
  CellTransformer,
  ProjectileTransformer,
  ChatMessageTransformer
} from "../../../shared/transformers";
import { UserStore } from "../../stores";

interface ConnectedClient {
  socket: WebSocket;
  playerId: number;
  roomName: string;
}

export class GameNetwork extends Gamux.GameComponent {
  socketMessageCount: { [id: number]: number } = {};
  wss: WebSocket.Server;
  clients: ConnectedClient[] = [];

  constructor(server: Http.Server, idStore: IdStore) {
    super();
    this.wss = new WebSocket.Server({ server: server });

    setInterval(() => {
      for (let id in this.socketMessageCount) {
        if (this.socketMessageCount.hasOwnProperty(id)) {
          this.socketMessageCount[id] = 0;
        }
      }
    }, 500);

    this.wss.on("connection", socket => {
      const urlParts = url.parse(socket.upgradeReq.url || "");
      const token = (querystring.parse(urlParts.query) || {}).token;
      let currentId = null;
      this.clients.push({ socket, roomName: "", playerId: currentId });

      socket.on("message", message => {
        message = message.slice(0, GameConfig.network.maxLength);

        if (currentId && this.socketMessageCount[currentId] > 50) {
          if (socket.readyState === socket.OPEN) socket.close();
          const event: Events.PlayerDisconnectedEvent = {
            type: Events.PLAYER_DISCONNECTED,
            playerId: currentId
          };
          this.emit(event);
        }
        const messageType = message.slice(0, 1);
        this.socketMessageCount[currentId]++;

        if (BufferUtils.areEqual(messageType, Messages.CONNECT_PLAYER)) {
          const idBuffer = idStore.getId();
          const id = PlayerTransformer.decodeProperty("id", idBuffer);
          currentId = id;
          const client = this.clients.find(c => c.socket === socket);
          if (client)
            client.playerId = id;
          this.setSocketPlayerId(id, socket);
          this.socketMessageCount[id] = 0;
          const event: Events.PlayerConnectedEvent = {
            type: Events.PLAYER_CONNECTED,
            playerId: id,
            connectionData: {
              weaponId: BufferUtils.fromUint8(message, 1),
              titleId: BufferUtils.fromUint8(message, 2),
              shipId: BufferUtils.ab2str(message, 3, 48),
              userId: BufferUtils.ab2str(message, 51, 48),
              sessionId: BufferUtils.ab2str(message, 99, 48),
              roomName: BufferUtils.ab2str(message, 147, 48),
              team: BufferUtils.fromUint8(message, 195),
              name: PlayerTransformer.decodeProperty("name", message, 196)
            },
            token: token
          };
          this.emit(event);
          socket.send(BufferUtils.concat(Messages.SET_PLAYER_ID, idBuffer));
        } else if (
          BufferUtils.areEqual(messageType, Messages.PRESSED_KEY) &&
          currentId
        ) {
          const event: Events.PlayerPressedKey = {
            type: Events.PLAYER_PRESSED_KEY,
            playerId: currentId,
            keyCode: BufferUtils.fromUint8(message, 1)
          };
          this.emit(event);
        } else if (
          BufferUtils.areEqual(messageType, Messages.RELEASED_KEY) &&
          currentId
        ) {
          const event: Events.PlayerReleasedKey = {
            type: Events.PLAYER_RELEASED_KEY,
            playerId: currentId,
            keyCode: BufferUtils.fromUint8(message, 1)
          };
          this.emit(event);
        } else if (
          BufferUtils.areEqual(messageType, Messages.ADD_CHAT_MESSAGE)
        ) {
          message = message.slice(0, GameConfig.chat.maxMessageLength * 2 + 1);
          let event: Events.ReceivedChatMessageEvent = {
            type: Events.RECEIVED_CHAT_MESSAGE,
            message: ChatMessageTransformer.decode(message, 1)
          };
          this.emit(event);
        } else if (
          BufferUtils.areEqual(messageType, Messages.REMOVE_PLAYER) &&
          currentId
        ) {
          const event: Events.PlayerDisconnectedEvent = {
            type: Events.PLAYER_DISCONNECTED,
            playerId: currentId
          };
          this.emit(event);
        } else if (BufferUtils.areEqual(messageType, Messages.PING)) {
          socket.send(
            BufferUtils.concat(
              Messages.PING,
              BufferUtils.str2ab(Date.now().toString())
            )
          );
        }
      });

      socket.on("close", () => {
        if (currentId) {
          let event: Events.PlayerDisconnectedEvent = {
            type: Events.PLAYER_DISCONNECTED,
            playerId: currentId
          };
          this.emit(event);
        }
        this.clients = this.clients.filter(c => c.socket !== socket);
      });
    });

    this.combineEventListeners(
      new PlayerNetwork(
        this.sendToRoom.bind(this),
        this.getSocketByPlayerId.bind(this)
      )
    );
    this.combineEventListeners(new ChatNetwork(this.sendToRoom.bind(this)));
    this.combineEventListeners(new DroneNetwork(this.sendToRoom.bind(this)));
    this.combineEventListeners(
      new RankingNetwork(this.getSocketByPlayerId.bind(this))
    );
    this.combineEventListeners(
      new RoomNetwork(
        this.getSocketByPlayerId.bind(this),
        this.setSocketRoomName.bind(this)
      )
    );
    this.combineEventListeners(
      new ProjectileNetwork(this.sendToRoom.bind(this))
    );
    this.combineEventListeners(
      new CollectibleNetwork(
        this.sendToRoom.bind(this),
        this.getSocketByPlayerId.bind(this)
      )
    );
    this.combineEventListeners(new MedalNetwork(this.sendToAll.bind(this)));
    this.combineEventListeners(new ArenaNetwork(this.sendToRoom.bind(this)));
  }

  sendToAll(message) {
    async.each(this.clients, ({ socket }) => {
      try {
        if (socket.readyState === socket.OPEN) socket.send(message);
      } catch (error) {
        pino.error(error);
      }
    });
  }

  sendToRoom(roomName: string, message: ArrayBuffer) {
    const room = this.clients.filter(c => c.roomName === roomName);
    async.each(room, ({ socket }) => {
      try {
        if (socket.readyState === socket.OPEN) socket.send(message);
      } catch (error) {
        pino.error(error);
      }
    });
  }

  // FIXME: Change to a custom Gamux store
  setSocketPlayerId(id: number, socket: WebSocket) {
    for (let i = 0; i < this.clients.length; i++) {
      const client = this.clients[i];
      if (socket === client.socket) {
        this.clients[i].playerId = id;
        break;
      }
    }
  }

  setSocketRoomName(roomName: string, socket: WebSocket) {
    for (let i = 0; i < this.clients.length; i++) {
      const client = this.clients[i];
      if (socket === client.socket) {
        this.clients[i].roomName = roomName;
        break;
      }
    }
  }

  // FIXME: Change to a custom Gamux store
  getSocketByPlayerId(id: number): WebSocket | null {
    const client = this.clients.find(c => c.playerId === id);
    return client ? client.socket : null;
  }
}
