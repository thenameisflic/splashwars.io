import * as Message from "../src/shared/messages";
import { BufferUtils } from "../src/shared/utils";
import * as Transformers from "../src/shared/transformers";
import * as Entities from "../src/shared/entities";
import * as Behavior from "./behaviors";
import { internet } from "faker";

const totalPlayerCount = document.getElementById("totalPlayerCount");
const increasePlayerButton = document.getElementById("increasePlayerButton");
const decreasePlayerButton = document.getElementById("decreasePlayerButton");

totalPlayerCount.innerText = "0";

const websockets = {};

const url = process.env.SOCKET_HOST || "ws://localhost";
const port = process.env.SOCKET_PORT;
const tick = 1000;

const clients: Client[] = [];
const playerMap: { [id: string]: Entities.SerializablePlayer } = {};

document.addEventListener("DOMContentLoaded", () => {
  increasePlayerButton.addEventListener("click", evt => {
    const client: Client = {
      socket: getSocket(internet.userName().slice(0, 9))
    };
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
        BufferUtils.areEqual(messageType, Message.PROJECTILE_HIT_PLAYER) ||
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
    clients.push(client);
    totalPlayerCount.innerText = clients.length.toString();
  });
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
  let address = url;
  if (port) address += ":" + port;

  const socket = <WebSocket>(<any>new WebSocket(address));
  socket.binaryType = "arraybuffer";

  socket.onopen = () => {
    const message = BufferUtils.concat(
      Message.CONNECT_PLAYER,
      BufferUtils.toUint8(0),
      BufferUtils.toUint8(0),
      BufferUtils.str2ab("", 24),
      BufferUtils.str2ab("", 24),
      BufferUtils.str2ab("", 24),
      Transformers.PlayerTransformer.encodeProperty(
        "name",
        internet.userName().slice(0, 10)
      )
    );
    socket.send(message);
  };

  return socket;
}

interface Client {
  behavior?: Behavior.ClientBehavior;
  socket: WebSocket;
}
