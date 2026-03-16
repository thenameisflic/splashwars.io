import { GameComponent } from "../../../gamux";
import * as Events from "../../server-events";
import * as Messages from "../../../shared/messages";
import { BufferUtils } from "../../../shared/utils";
import { ChatMessageTransformer } from "../../../shared/transformers";

export class ChatNetwork extends GameComponent {
  constructor(sendToRoom: (roomName: string, message: ArrayBuffer) => any) {
    super();
    this.addEventListener({
      type: Events.NOTIFY_CHAT_MESSAGE_CREATED,
      callback: (event: Events.NotifyChatMessageCreatedEvent) => {
        const message = BufferUtils.concat(
          Messages.ADD_CHAT_MESSAGE,
          ChatMessageTransformer.encode(event.message)
        );
        sendToRoom(event.roomName, message);
      }
    });
  }
}
