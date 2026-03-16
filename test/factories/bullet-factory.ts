import { Projectile, SerializableProjectile } from "../../src/shared/entities";
import { Team } from "../../src/shared/enums";
import { random } from "faker";
import * as extend from "extend";

export class BulletFactory {
  static create(): Projectile {
    return {
      id: random.number(254),
      sourceId: random.number(65535),
      sourceType: random.number(2),
      team: random.number(Team.BROOM),
      position: {
        x: random.number(640),
        y: random.number(480)
      },
      rotation: random.number(359),
      fireType: random.number(2),
      time: random.number(254)
    };
  }

  static createSerializable(): SerializableProjectile {
    return extend({}, this.create(), {
      origin: {
        x: random.number(640),
        y: random.number(480)
      }
    });
  }

  static createArray(amount?: number): Projectile[] {
    if (!amount) amount = random.number(50);
    const bullets = [];
    while (amount--) bullets.push(this.create());
    return bullets;
  }
}
