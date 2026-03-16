import playerIdReducer from "../../../src/shared/reducers/playerId";
import { SetPlayerIdAction, SET_PLAYER_ID } from "../../../src/shared/actions";
import { PlayerFactory } from "../../factories";
import { expect } from "chai";
import { random } from "faker";

describe("Player Id Reducer", () => {
  let state;

  beforeEach(() => {
    state = random.number();
  });

  it("should return a default state", () => {
    expect(playerIdReducer(undefined, undefined)).to.be.a("number");
  });

  describe(SET_PLAYER_ID, () => {
    it("should set playerId property", () => {
      let action: SetPlayerIdAction = {
        type: SET_PLAYER_ID,
        playerId: random.number()
      };
      const reducedState = playerIdReducer(state, action);
      expect(reducedState).to.equal(action.playerId);
    });
  });
});
