import { BufferUtils } from "../utils";
import { ChatMessage } from "../entities";
import { PlayerTransformer } from "../transformers";

export class ChatMessageTransformer {
  static encode(message: ChatMessage): ArrayBuffer {
    const playerId = this.encodeProperty("playerId", message.playerId);
    const content = this.encodeProperty("content", message.content);
    return BufferUtils.concat(playerId, content);
  }

  static encodeProperty(name: string, value: any) {
    switch (name) {
      case "playerId":
        return PlayerTransformer.encodeProperty("id", value);
      case "content":
        return BufferUtils.str2ab(value);
      default:
        throw new Error("Tried to encode unknown property " + name);
    }
  }

  static decode(buffer: ArrayBuffer, offset = 0): ChatMessage {
    return {
      playerId: this.decodeProperty("playerId", buffer, offset),
      content: this.decodeProperty("content", buffer, offset + 2)
    };
  }

  static decodeProperty(name: string, buffer: ArrayBuffer, offset = 0) {
    switch (name) {
      case "playerId":
        return PlayerTransformer.decodeProperty("id", buffer, offset);
      case "content":
        return BufferUtils.ab2str(buffer, offset);
      default:
        throw new Error("Tried to encode unknown property " + name);
    }
  }
}
