import { Cell } from "../../src/shared/entities";
import { Team } from "../../src/shared/enums";
import { random } from "faker";

export class CellFactory {
  static create(): Cell {
    return {
      id: random.number(254),
      team: Team.CERULEAN,
      playerId: random.number(65535)
    };
  }

  static createArray(amount?: number): Cell[] {
    if (!amount) amount = random.number(50);
    const cells = [];
    while (amount--) cells.push(CellFactory.create());
    return cells;
  }
}
