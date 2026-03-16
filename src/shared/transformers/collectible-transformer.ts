import { Collectible } from "../entities";
import { BufferUtils } from "../utils";

export class CollectibleTransformer {
  static encode(collectible: Collectible): ArrayBuffer {
    const id = CollectibleTransformer.encodeProperty("id", collectible.id);
    const x = CollectibleTransformer.encodeProperty(
      "position.x",
      collectible.position.x
    );
    const y = CollectibleTransformer.encodeProperty(
      "position.y",
      collectible.position.y
    );
    const itemId = CollectibleTransformer.encodeProperty(
      "itemId",
      collectible.itemId
    );
    return BufferUtils.concat(id, x, y, itemId);
  }

  static encodeProperty(name: string, value): ArrayBuffer {
    switch (name) {
      case "id":
        return BufferUtils.toUint8(value);
      case "position.x":
        return BufferUtils.toUint16(value);
      case "position.y":
        return BufferUtils.toUint16(value);
      case "itemId":
        return BufferUtils.toUint8(value);
      default:
        throw new Error(`Tried to encode unknown property ${name}`);
    }
  }

  static encodeCollection(ids: number[]): ArrayBuffer {
    let message = new ArrayBuffer(0);
    ids.forEach(id => {
      message = BufferUtils.concat(
        message,
        CollectibleTransformer.encodeProperty("id", id)
      );
    });
    return message;
  }

  static decode(buffer: ArrayBuffer, offset = 0): Collectible {
    return {
      id: CollectibleTransformer.decodeProperty("id", buffer, offset),
      position: {
        x: CollectibleTransformer.decodeProperty(
          "position.x",
          buffer,
          offset + 1
        ),
        y: CollectibleTransformer.decodeProperty(
          "position.y",
          buffer,
          offset + 3
        )
      },
      itemId: CollectibleTransformer.decodeProperty(
        "itemId",
        buffer,
        offset + 5
      )
    };
  }

  static decodeProperty(name: string, buffer: ArrayBuffer, offset = 0) {
    switch (name) {
      case "id":
        return BufferUtils.fromUint8(buffer, offset);
      case "position.x":
        return BufferUtils.fromUint16(buffer, offset);
      case "position.y":
        return BufferUtils.fromUint16(buffer, offset);
      case "itemId":
        return BufferUtils.fromUint8(buffer, offset);
      default:
        throw new Error(`Tried to decode unknown propert ${name}`);
    }
  }

  static decodeCollection(buffer: ArrayBuffer, offset = 0): number[] {
    const ids: number[] = [];
    const length = buffer.byteLength - offset;
    for (let idx = 0; idx < length; idx += 1) {
      ids.push(
        CollectibleTransformer.decodeProperty("id", buffer, offset + idx)
      );
    }
    return ids;
  }
}
