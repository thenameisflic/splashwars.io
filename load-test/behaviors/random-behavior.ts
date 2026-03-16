import { ClientBehavior } from "./";
import { BufferUtils } from "../../src/shared/utils";
import * as Message from "../../src/shared/messages";
import * as Transformers from "../../src/shared/transformers";
import { internet } from "faker";

export class RandomBehavior implements ClientBehavior {
  isPressingLeft: boolean;
  isPressingRight: boolean;

  constructor(public id: number) {
    this.isPressingLeft = false;
    this.isPressingRight = false;
  }

  tick(state: any) {
    let messages = [];
    const player = state.players.filter(p => p.id === this.id)[0];

    if (!player) {
      console.log("Client died, respawning");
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
      messages.push(message);
      return messages;
    }
    const id = Transformers.PlayerTransformer.encodeProperty("id", this.id);

    if (this.coinFlip()) {
      if (this.isPressingLeft) {
        messages.push(
          BufferUtils.concat(Message.RELEASED_KEY, BufferUtils.toUint8(37))
        );
        this.isPressingLeft = false;
      } else if (!this.isPressingLeft) {
        messages.push(
          BufferUtils.concat(Message.PRESSED_KEY, BufferUtils.toUint8(37))
        );
        this.isPressingLeft = true;
      } else if (this.isPressingRight) {
        messages.push(
          BufferUtils.concat(Message.RELEASED_KEY, BufferUtils.toUint8(39))
        );
        this.isPressingRight = false;
      } else if (!this.isPressingRight) {
        messages.push(
          BufferUtils.concat(Message.PRESSED_KEY, BufferUtils.toUint8(39))
        );
        this.isPressingRight = true;
      }
    }

    if (this.coinFlip())
      messages.push(
        BufferUtils.concat(Message.PRESSED_KEY, BufferUtils.toUint8(32))
      );

    return messages;
  }

  private coinFlip() {
    return Math.random() < 0.5;
  }
}
