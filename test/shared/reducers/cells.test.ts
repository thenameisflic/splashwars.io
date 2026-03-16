import cellReducer from "../../../src/shared/reducers/cells";
import * as Actions from "../../../src/shared/actions";
import { CellFactory } from "../../factories";
import { Team } from "../../../src/shared/enums";
import { expect } from "chai";
import * as extend from "extend";
import { random } from "faker";

describe("Cell Reducer", () => {
  let state;

  beforeEach(() => {
    state = CellFactory.createArray();
  });

  it("should return a default state", () => {
    expect(cellReducer(undefined, <any>{})).to.be.an("array");
  });

  describe(Actions.UPDATE_CELL, () => {
    // Unstable
    xit("should update cell property", () => {
      const cellsAfter = CellFactory.createArray();
      const cell = extend({}, cellsAfter[0]);
      cell.team = Team.BROOM;
      let action: Actions.UpdateCellAction = {
        type: Actions.UPDATE_CELL,
        cell
      };
      const reducedState = cellReducer(
        state.concat([cell]).concat(cellsAfter),
        action
      );
      const reducedCell = reducedState.filter(c => c.id === cell.id)[0];
      expect(reducedCell.team).to.equal(cell.team);
    });
  });
});
