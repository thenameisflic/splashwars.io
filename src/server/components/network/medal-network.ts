import { GameComponent } from "../../../gamux";
import * as Events from "../../server-events";
import * as Messages from "../../../shared/messages";
import { BufferUtils } from "../../../shared/utils";

export class MedalNetwork extends GameComponent {
    constructor(sendToAll: (message: ArrayBuffer) => any) {
        super();
        this.addEventListener({
            type: Events.NOTIFY_MEDAL_ADDED,
            callback: (event: Events.NotifyMedalAdded) => {
                const message = BufferUtils.concat(
                    Messages.ADD_MEDAL,
                    BufferUtils.toUint8(event.medalId),
                    BufferUtils.str2ab(event.userId)
                );
                setTimeout(() => sendToAll(message));
            }
        });
    }
}
