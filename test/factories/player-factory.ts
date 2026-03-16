import * as faker from "faker";

import { Player, SerializablePlayer } from "../../src/shared/entities";
import { Team, PlayerStatusFlag } from "../../src/shared/enums";
import { PlayerStatusMask } from "../../src/shared/masks";
import { GameConfig } from "../../game-config";
import * as extend from "extend";

export class PlayerFactory {
  static create(): Player {
    return {
      id: faker.random.number(65536),
      position: {
        x: faker.random.number(GameConfig.level.width),
        y: faker.random.number(GameConfig.level.height)
      },
      rotation: faker.random.number(360),
      statusMask: new PlayerStatusMask(PlayerStatusFlag.ROTATING_LEFT),
      fireType: faker.random.number(10),
      shipType: faker.random.number(10),
      remainingTurbo: faker.random.number(100)
    };
  }

  static createSerializable(): SerializablePlayer {
    return extend({}, PlayerFactory.create(), {
      name: faker.internet
        .userName()
        .slice(0, GameConfig.tank.usernameMaxLength),
      fireCooldown: faker.random.number(4),
      slowdownCooldown: faker.random.number(10),
      invulnerabilityCooldown: faker.random.number(10),
      team: faker.random.number(Team.BROOM),
      kills: 0,
      titleId: faker.random.number(65535),
      collectibles: [
        faker.random.number(255),
        faker.random.number(255),
        faker.random.number(255),
        faker.random.number(255)
      ]
    });
  }

  static createArray(amount?: number): Player[] {
    if (!amount) amount = faker.random.number(50);
    const players = [];
    while (amount--) {
      players.push(PlayerFactory.create());
    }
    return players;
  }

  static createSerializableArray(amount?: number): SerializablePlayer[] {
    if (!amount) amount = faker.random.number(50);
    const players = [];
    while (amount--) {
      players.push(PlayerFactory.createSerializable());
    }
    return players;
  }
}
