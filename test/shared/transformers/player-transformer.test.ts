import { expect } from "chai";
import { Player } from "../../../src/shared/entities";
import { PlayerTransformer } from "../../../src/shared/transformers";
import { PlayerFactory } from "../../factories";
import { BufferUtils } from "../../../src/shared/utils";

describe("PlayerTransformer", () => {
  describe("encode", () => {
    let player: Player;

    beforeEach(() => {
      player = PlayerFactory.create();
    });

    it("should be able to encode and decode all properties", () => {
      const encoded = PlayerTransformer.encode(player);
      const decoded = PlayerTransformer.decode(encoded);
      expect(decoded).to.eql(player);
    });

    it("should encode and decode serializable", () => {
      const serializablePlayer = PlayerFactory.createSerializable();
      const encoded = PlayerTransformer.encodeSerializable(serializablePlayer);
      const decoded = PlayerTransformer.decodeSerializable(encoded);
      expect(decoded.name).to.eql(serializablePlayer.name);
      expect(decoded.collectibles).to.eql(serializablePlayer.collectibles);
    });
  });
});
