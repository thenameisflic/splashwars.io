import { Drone } from "../entities";
import { BufferUtils } from "../utils";
import { PlayerTransformer } from "./";
import { DroneStatusMask } from "../masks";

export class DroneTransformer {
  static decode(buffer: ArrayBuffer, offset = 0): Drone {
    return {
      id: this.decodeProperty("id", buffer, offset + 0),
      playerId: PlayerTransformer.decodeProperty("id", buffer, offset + 2),
      team: PlayerTransformer.decodeProperty("team", buffer, offset + 4),
      position: {
        x: PlayerTransformer.decodeProperty("position.x", buffer, offset + 5),
        y: PlayerTransformer.decodeProperty("position.y", buffer, offset + 7)
      },
      rotation: PlayerTransformer.decodeProperty(
        "rotation",
        buffer,
        offset + 9
      ),
      statusMask: new DroneStatusMask(
        this.decodeProperty("statusMask", buffer, offset + 11)
      )
    };
  }

  static decodeProperty(name: string, buffer: ArrayBuffer, offset = 0) {
    switch (name) {
      case "id":
        return BufferUtils.fromUint16(buffer, offset);
      case "statusMask":
        return BufferUtils.fromUint8(buffer, offset);
      default:
        throw new Error("Tried to decode unknown property: " + name);
    }
  }

  static encode(drone: Drone): ArrayBuffer {
    const id = this.encodeProperty("id", drone.id);
    const playerId = PlayerTransformer.encodeProperty("id", drone.playerId);
    const team = PlayerTransformer.encodeProperty("team", drone.team);
    const x = PlayerTransformer.encodeProperty("position.x", drone.position.x);
    const y = PlayerTransformer.encodeProperty("position.y", drone.position.y);
    const rotation = PlayerTransformer.encodeProperty(
      "rotation",
      drone.rotation
    );
    const statusMask = this.encodeProperty("statusMask", drone.statusMask.mask);
    return BufferUtils.concat(id, playerId, team, x, y, rotation, statusMask);
  }

  static encodeProperty(name: string, value: any) {
    switch (name) {
      case "id":
        return BufferUtils.toUint16(value);
      case "statusMask":
        return BufferUtils.toUint8(value);
      default:
        throw new Error("Tried to decode unknown property: " + name);
    }
  }
}
