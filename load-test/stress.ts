const argv = require("yargs").demandOption(["c"]).argv;
import * as ws from "uws";
import * as Message from "../src/shared/messages";
import { BufferUtils } from "../src/shared/utils";
import * as Transformers from "../src/shared/transformers";
import * as Entities from "../src/shared/entities";
import * as Behavior from "./behaviors";
import { internet } from "faker";

const url = process.env.SOCKET_HOST || "ws://localhost";
const port = process.env.SOCKET_PORT || "3000";
const tick = 1000;

console.log("Starting test suite with " + argv.c + " clients.");
let clients: Client[] = Array.from({ length: argv.c }, () => {
  return {
    socket: getSocket(internet.userName())
  };
});

const playerMap: { [id: string]: Entities.SerializablePlayer } = {};

clients.forEach(client => {
  client.socket.onmessage = message => {
    const messageType = new Uint8Array(message.data, 0, 1);

    if (BufferUtils.areEqual(messageType, Message.ADD_PLAYER)) {
      const player = Transformers.PlayerTransformer.decodeSerializable(
        message.data,
        1
      );
      if (!playerMap[player.id]) playerMap[player.id] = player;
    } else if (BufferUtils.areEqual(messageType, Message.SET_PLAYER_ID)) {
      const id = Transformers.PlayerTransformer.decodeProperty(
        "id",
        message.data,
        1
      );
      client.behavior = new Behavior.RandomBehavior(id);
    } else if (
      BufferUtils.areEqual(messageType, Message.BULLET_HIT_PLAYER) ||
      BufferUtils.areEqual(
        messageType,
        Message.DRONE_HIT_PLAYER ||
          BufferUtils.areEqual(messageType, Message.REMOVE_PLAYER)
      )
    ) {
      const id = Transformers.PlayerTransformer.decodeProperty(
        "id",
        message.data,
        1
      );
      delete playerMap[id];
    }
  };
});

setInterval(() => {
  clients.filter(c => !!c.behavior).forEach(client => {
    const messages = client.behavior.tick({
      players: Object.keys(playerMap).map(id => playerMap[id])
    });
    messages.forEach(m => client.socket.send(m));
  });
}, tick);

function getSocket(name: string): WebSocket {
  const address = `${url}:${port}`;

  const socket = <WebSocket>(<any>new WebSocket(address));
  socket.binaryType = "arraybuffer";

  socket.onopen = () => {
    const message = BufferUtils.concat(
      Message.CONNECT_PLAYER,
      Transformers.PlayerTransformer.encodeProperty("name", name)
    );
    socket.send(message);
  };

  return socket;
}

interface Client {
  behavior?: Behavior.ClientBehavior;
  socket: WebSocket;
}
