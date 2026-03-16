import { Drone, SerializableDrone } from "../../src/shared/entities";
import { DroneStatusMask } from "../../src/shared/masks";
import { random } from "faker";

export class DroneFactory {
  static create(): Drone {
    return {
      id: random.number(65356),
      playerId: random.number(65356),
      team: random.number(254),
      position: {
        x: random.number(65356),
        y: random.number(65356)
      },
      rotation: random.number(359),
      statusMask: new DroneStatusMask(random.number(256))
    };
  }
}
