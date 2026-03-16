import { CollectibleTransformer } from "../../../src/shared/transformers";
import * as Factories from "../../factories";
import { expect } from "chai";

describe("Collectible Transformer", () => {
  it("should encode and decode collectible", () => {
    const collectible = Factories.CollectibleFactory.create();
    const encoded = CollectibleTransformer.encode(collectible);
    const decoded = CollectibleTransformer.decode(encoded);
    expect(decoded).to.eql(collectible);
  });

  it("should encode and decode empty collection", () => {
    const ids = [];
    const encoded = CollectibleTransformer.encodeCollection(ids);
    const decoded = CollectibleTransformer.decodeCollection(encoded);
    expect(decoded).to.eql(ids);
  });

  it("should encode and decode collection", () => {
    const ids = [
      Factories.CollectibleFactory.create().id,
      Factories.CollectibleFactory.create().id,
      Factories.CollectibleFactory.create().id
    ];
    const encoded = CollectibleTransformer.encodeCollection(ids);
    const decoded = CollectibleTransformer.decodeCollection(encoded);
    expect(decoded).to.eql(ids);
  });
});
