import { Room } from "../entities";
import { BufferUtils } from "../utils";

export class RoomTransfomer {
  static encode(room: Room) {
    return BufferUtils.concat(
      this.encodeProperty("name", room.name),
      this.encodeProperty("label", room.label),
      this.encodeProperty("width", room.width),
      this.encodeProperty("height", room.height),
      this.encodeProperty("time", room.time)
    );
  }

  static encodeProperty(name: string, value: any): ArrayBuffer {
    switch (name) {
      case "name":
        return BufferUtils.str2ab(value, 48);
      case "label":
        return BufferUtils.str2ab(value, 48);
      case "width":
        return BufferUtils.toUint16(value);
      case "height":
        return BufferUtils.toUint16(value);
      case "time":
        return BufferUtils.toUint16(value);
    }
  }

  static decode(message: ArrayBuffer, offset = 0): Room {
    return {
      name: BufferUtils.ab2str(message, 0 + offset, 96).trim(),
      label: BufferUtils.ab2str(message, 96 + offset, 96).trim(),
      width: BufferUtils.fromUint16(message, 192 + offset),
      height: BufferUtils.fromUint16(message, 194 + offset),
      time: BufferUtils.fromUint16(message, 196 + offset),
      disabled: false
    };
  }
}
