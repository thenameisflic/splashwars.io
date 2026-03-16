import { Projectile } from "../entities";
import { BufferUtils } from "../utils";
import { PlayerTransformer } from "./";

export class ProjectileTransformer {
  static decode(buffer: ArrayBuffer, offset = 0): Projectile {
    return {
      id: this.decodeProperty("id", buffer, offset + 0),
      sourceId: PlayerTransformer.decodeProperty("id", buffer, offset + 1),
      sourceType: this.decodeProperty("sourceType", buffer, offset + 3),
      team: this.decodeProperty("team", buffer, offset + 4),
      position: {
        x: this.decodeProperty("position.x", buffer, offset + 5),
        y: this.decodeProperty("position.y", buffer, offset + 7)
      },
      rotation: this.decodeProperty("rotation", buffer, offset + 9),
      fireType: this.decodeProperty("fireType", buffer, offset + 11),
      time: this.decodeProperty("time", buffer, offset + 12),
      origin: {
        x: this.decodeProperty("origin.x", buffer, offset + 13),
        y: this.decodeProperty("origin.y", buffer, offset + 15)
      },
      sineDirection: this.decodeProperty("sineDirection", buffer, offset + 17)
    };
  }

  static decodeProperty(name: string, buffer: ArrayBuffer, offset = 0) {
    switch (name) {
      case "id":
        return BufferUtils.fromUint8(buffer, offset);
      case "team":
        return BufferUtils.fromUint8(buffer, offset);
      case "position.x":
        return BufferUtils.fromUint16(buffer, offset);
      case "position.y":
        return BufferUtils.fromUint16(buffer, offset);
      case "origin.x":
        return BufferUtils.fromUint16(buffer, offset);
      case "origin.y":
        return BufferUtils.fromUint16(buffer, offset);
      case "rotation":
        return BufferUtils.fromUint16(buffer, offset);
      case "sourceType":
        return BufferUtils.fromUint8(buffer, offset);
      case "fireType":
        return BufferUtils.fromUint8(buffer, offset);
      case "time":
        return BufferUtils.fromUint8(buffer, offset);
      case "sineDirection":
        return BufferUtils.fromInt8(buffer, offset);
      default:
        throw new Error("Tried to decode unknown property: " + name);
    }
  }

  static encode(projectile: Projectile): ArrayBuffer {
    const id = this.encodeProperty("id", projectile.id);
    const sourceId = PlayerTransformer.encodeProperty(
      "id",
      projectile.sourceId
    );
    const sourceType = this.encodeProperty("sourceType", projectile.sourceType);
    const team = this.encodeProperty("team", projectile.team);
    const x = this.encodeProperty("position.x", projectile.position.x);
    const y = this.encodeProperty("position.y", projectile.position.y);
    const rotation = this.encodeProperty("rotation", projectile.rotation);
    const fireType = this.encodeProperty("fireType", projectile.fireType);
    const time = this.encodeProperty("time", projectile.time);
    const originX = this.encodeProperty("origin.x", projectile.origin.x);
    const originY = this.encodeProperty("origin.y", projectile.origin.y);
    const sineDirection = this.encodeProperty(
      "sineDirection",
      projectile.sineDirection
    );

    return BufferUtils.concat(
      id,
      sourceId,
      sourceType,
      team,
      x,
      y,
      rotation,
      fireType,
      time,
      originX,
      originY,
      sineDirection
    );
  }

  static encodeProperty(name: string, value: any) {
    switch (name) {
      case "id":
        return BufferUtils.toUint8(value);
      case "sourceType":
        return BufferUtils.toUint8(value);
      case "team":
        return BufferUtils.toUint8(value);
      case "position.x":
        return BufferUtils.toUint16(value);
      case "position.y":
        return BufferUtils.toUint16(value);
      case "origin.x":
        return BufferUtils.toUint16(value);
      case "origin.y":
        return BufferUtils.toUint16(value);
      case "rotation":
        return BufferUtils.toUint16(value);
      case "fireType":
        return BufferUtils.toUint8(value);
      case "time":
        return BufferUtils.toUint8(value);
      case "sineDirection":
        return BufferUtils.toInt8(value);
      default:
        throw new Error("Tried to decode unknown property: " + name);
    }
  }
}
