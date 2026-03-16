import { Collectible } from "../entities";
import { BufferUtils } from "../utils";
import { GameConfig } from "../../../game-config";

export class SkillTransformer {
  static encodeProperty(name: string, value): ArrayBuffer {
    switch (name) {
      case "id":
        return BufferUtils.toUint8(value);
      default:
        throw new Error(`Tried to encode unknown property ${name}`);
    }
  }

  static encodeCollection(ids: number[]): ArrayBuffer {
    let message = new ArrayBuffer(0);
    while (ids.length < GameConfig.tank.maxShipLevel) ids.push(0);

    ids.forEach(id => {
      message = BufferUtils.concat(
        message,
        SkillTransformer.encodeProperty("id", id)
      );
    });
    return message;
  }

  static decodeProperty(name: string, buffer: ArrayBuffer, offset = 0) {
    switch (name) {
      case "id":
        return BufferUtils.fromUint8(buffer, offset);
      default:
        throw new Error(`Tried to decode unknown propert ${name}`);
    }
  }

  static decodeCollection(buffer: ArrayBuffer, offset = 0): number[] {
    const ids: number[] = [];
    const length = buffer.byteLength - offset;
    for (let idx = 0; idx < length; idx += 1)
      ids.push(SkillTransformer.decodeProperty("id", buffer, offset + idx));
    return ids.filter(i => i); // Filter out zeros
  }
}
