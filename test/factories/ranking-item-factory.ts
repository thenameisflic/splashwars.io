import { RankingItem } from "../../src/shared/entities";
import { PlayerFactory } from "./";
import { random } from "faker";

export class RankingItemFactory {
  static create(): RankingItem {
    return {
      kills: 0,
      team: PlayerFactory.createSerializable().team,
      percentage: Math.floor(Number((random.number(100) / 100).toFixed(2))),
      players: []
    };
  }

  static createArray(amount?: number) {
    if (!amount) amount = random.number(50);

    const items = [];
    while (amount--) items.push(this.create());
    return items;
  }
}
