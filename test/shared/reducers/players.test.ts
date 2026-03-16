import playerReducer from "../../../src/shared/reducers/players";
import { Player, SerializablePlayer } from "../../../src/shared/entities";
import { PlayerStatusFlag } from "../../../src/shared/enums";
import { PlayerStatusMask } from "../../../src/shared/masks";
import {
  AddPlayerAction,
  ADD_PLAYER,
  RemovePlayerAction,
  REMOVE_PLAYER,
  UpdatePlayerAction,
  UPDATE_PLAYER,
  AddBulletAction,
  ADD_BULLET,
  SetPlayerFlagAction,
  SET_PLAYER_FLAG,
  UnsetPlayerFlagAction,
  UNSET_PLAYER_FLAG
} from "../../../src/shared/actions";
import { PlayerFactory, BulletFactory } from "../../factories";
import { expect } from "chai";
import { random } from "faker";
import { GameConfig } from "../../../game-config";
import * as extend from "extend";

describe("Player reducer", () => {
  let state;

  beforeEach(() => {
    state = PlayerFactory.createArray(30);
  });

  it("should return a default state", () => {
    expect(playerReducer(undefined, undefined)).to.be.ok;
  });

  describe(ADD_PLAYER, () => {
    it("should add new player to state", () => {
      const player = PlayerFactory.createSerializable();
      const action: AddPlayerAction = {
        type: ADD_PLAYER,
        player
      };
      const reducedState = playerReducer(state, action);
      expect(reducedState[reducedState.length - 1]).to.eql(action.player);
    });
  });

  describe(REMOVE_PLAYER, () => {
    it("should remove player with same id from state", () => {
      const playersAfter = PlayerFactory.createArray(10);
      const player = state[state.length - 1];
      const action: RemovePlayerAction = {
        type: REMOVE_PLAYER,
        playerId: player.id
      };
      const reducedState = playerReducer(state, action);
      expect(reducedState).not.to.contain(player);
    });
  });

  describe(UPDATE_PLAYER, () => {
    it("should change player state", () => {
      const playersAfter = PlayerFactory.createArray();
      const player = PlayerFactory.create();
      const action: UpdatePlayerAction = {
        type: UPDATE_PLAYER,
        player
      };

      state = state.concat([player]).concat(playersAfter);
      const reducedState = playerReducer(state, action);
      const reducedPlayer = reducedState.filter(p => p.id === player.id)[0];
      if (reducedPlayer)
        expect(reducedPlayer.rotation).to.eql(action.player.rotation);
    });

    it("should set statusMask even if it equals zero", () => {
      const player: Player = extend({}, state[0]);
      player.statusMask = new PlayerStatusMask(PlayerStatusFlag.NONE);
      state[0].statusMask = new PlayerStatusMask(
        PlayerStatusFlag.ROTATING_LEFT
      );
      const action: UpdatePlayerAction = {
        type: UPDATE_PLAYER,
        player
      };
      const reducedState = playerReducer(state, action);
      const reducedPlayer = reducedState.filter(p => p.id === player.id)[0];
      expect(reducedPlayer.statusMask).to.eql(player.statusMask);
    });

    it("should preserve unchanged properties", () => {
      const player: Player = extend({}, state[0]);
      const oldRotation = state[0].rotation;
      player.rotation = null;
      const action: UpdatePlayerAction = {
        type: UPDATE_PLAYER,
        player
      };
      const reducedState = playerReducer(state, action);
      const reducedPlayer = reducedState.filter(p => p.id === player.id)[0];
      expect(reducedPlayer.rotation).to.equal(oldRotation);
    });
  });

  describe(`SET_PLAYER_FLAG`, () => {
    it("should set flag in player", () => {
      const player = PlayerFactory.createSerializable();
      player.statusMask = new PlayerStatusMask();
      const action: SetPlayerFlagAction = {
        type: SET_PLAYER_FLAG,
        playerId: player.id,
        flag: PlayerStatusFlag.ROTATING_LEFT
      };
      const reducedState: SerializablePlayer[] = playerReducer(
        [player],
        action
      );
      const reducedPlayer = reducedState[0];
      expect(reducedPlayer.statusMask.has(PlayerStatusFlag.ROTATING_LEFT)).to.be
        .true;
    });
  });

  describe(`UNSET_PLAYER_FLAG`, () => {
    it("should unset flag in player", () => {
      const player = PlayerFactory.createSerializable();
      player.statusMask = new PlayerStatusMask(PlayerStatusFlag.ROTATING_LEFT);
      const action: UnsetPlayerFlagAction = {
        type: UNSET_PLAYER_FLAG,
        playerId: player.id,
        flag: PlayerStatusFlag.ROTATING_LEFT
      };
      const reducedState: SerializablePlayer[] = playerReducer(
        [player],
        action
      );
      const reducedPlayer = reducedState[0];
      expect(reducedPlayer.statusMask.has(PlayerStatusFlag.ROTATING_LEFT)).to.be
        .false;
    });
  });
});
