import { Team } from "../../../src/shared/enums";
import { GameConfig } from "../../../game-config";
import { Projectile } from "../../../src/shared/entities";
import bulletReducer from "../../../src/shared/reducers/bullets";
import * as Factories from "../../factories";
import * as Actions from "../../../src/shared/actions";
import { expect } from "chai";
import * as extend from "extend";

describe("Bullet reducer", () => {
  let state: Projectile[];

  beforeEach(() => {
    state = Factories.BulletFactory.createArray();
  });

  describe(`${Actions.WORLD_STEP}`, () => {
    it("should destroy bullet if collided with a player of another team and id is null", () => {
      const player = Factories.PlayerFactory.createSerializable();
      player.team = Team.CERULEAN;
      const bullet = Factories.BulletFactory.createSerializable();
      bullet.id = null;
      bullet.team = Team.RED_ORANGE;
      bullet.position = {
        x: player.position.x + 1,
        y: player.position.y + 1
      };

      const action: Actions.WorldStepAction = {
        type: Actions.WORLD_STEP,
        deltaTime: 0.5,
        players: [player],
        drones: [],
        isInterval: false
      };

      const reducedState = bulletReducer([bullet], action);
      expect(reducedState).to.be.empty;
    });

    xit(
      "should set hit if collided with a player of another team and id is not null",
      () => {
        const player = Factories.PlayerFactory.createSerializable();
        player.team = Team.CERULEAN;
        const bullet = Factories.BulletFactory.createSerializable();
        bullet.team = Team.RED_ORANGE;
        bullet.position = {
          x: player.position.x + 1,
          y: player.position.y + 1
        };

        const action: Actions.WorldStepAction = {
          type: Actions.WORLD_STEP,
          deltaTime: 0.5,
          players: [player],
          drones: [],
          isInterval: false
        };

        const reducedState = bulletReducer([bullet], action);
        expect(reducedState[0].hit).to.eql(player);
      }
    );

    it("should destroy bullet if outside map bounds", () => {
      const bullet = Factories.BulletFactory.createSerializable();
      bullet.position.x = GameConfig.level.width + 100;
      const action: Actions.WorldStepAction = {
        type: Actions.WORLD_STEP,
        deltaTime: 0.5,
        players: [],
        drones: [],
        isInterval: false
      };

      const reducedState = bulletReducer([bullet], action);
      expect(reducedState).to.be.empty;
    });
  });
});
