import { RankingItem } from "../../../src/shared/entities";
import { RankingTransformer } from "../../../src/shared/transformers";
import { PlayerFactory, RankingItemFactory } from "../../factories";
import { BufferUtils } from "../../../src/shared/utils";
import { random } from "faker";
import { expect } from "chai";

describe("RankingTransformer", () => {
  it("should encode and decode an single item", () => {
    const rankingItem: RankingItem = RankingItemFactory.create();
    const decoded = RankingTransformer.decode(
      RankingTransformer.encode(rankingItem)
    );
    expect(decoded).to.eql(rankingItem);
  });

  describe("array decoder", () => {
    it("should encode and decode an array of items", () => {
      const items: RankingItem[] = RankingItemFactory.createArray(3);
      const decoded = RankingTransformer.decodeArray(
        RankingTransformer.encodeArray(items)
      );
      expect(decoded).to.eql(items);
    });

    it("should encode and decode an array with offset", () => {
      const items: RankingItem[] = RankingItemFactory.createArray();
      const message = BufferUtils.concat(
        new Uint8Array([12]),
        RankingTransformer.encodeArray(items)
      );
      const decoded = RankingTransformer.decodeArray(message, 1);
      expect(decoded).to.eql(items);
    });
  });
});
