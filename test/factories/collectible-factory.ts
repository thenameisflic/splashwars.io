import { Collectible } from "../../src/shared/entities";
import { random } from "faker";
import * as extend from "extend";

export class CollectibleFactory {
  static create(): Collectible {
    return {
      id: random.number(255),
      position: {
        x: random.number(65535),
        y: random.number(65535)
      },
      itemId: random.number(255)
    };
  }
}
