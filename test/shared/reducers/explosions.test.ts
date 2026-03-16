import * as Actions from "../../../src/shared/actions";
import explosionsReducer from "../../../src/shared/reducers/explosions";
import * as Factories from "../../factories";
import { expect } from "chai";
import * as extend from "extend";

describe("Explosion Reducer", () => {
  it("should add explosion", () => {
    const explosion = Factories.ExplosionFactory.createSerializable();
    const state = [];
    const action: Actions.AddExplosionAction = {
      type: Actions.ADD_EXPLOSION,
      explosion
    };
    const reducedState = explosionsReducer(state, action);
    expect(reducedState).to.eql([explosion]);
  });

  it("should decrease time on world step by a factor of dt / 100", () => {
    const explosion = Factories.ExplosionFactory.createSerializable();
    const state = [explosion];
    const deltaTime = 1.6666;
    const action: Actions.WorldStepAction = {
      type: Actions.WORLD_STEP,
      isInterval: false,
      deltaTime,
      players: [],
      drones: []
    };
    const reduced = explosionsReducer(state, action);
    expect(reduced).to.eql([
      extend({}, explosion, {
        time: explosion.time - deltaTime / 100
      })
    ]);
  });
});
