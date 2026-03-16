import { GameComponent, GameComponentEventListener } from "../../../src/gamux";
import * as sinon from "sinon";
import * as chai from "chai";
chai.use(require("sinon-chai"));

class SampleGameComponent extends GameComponent {}

describe("GameComponent", () => {
  it("should call correct listener for child events", () => {
    const listener: GameComponentEventListener = {
      type: "EVENT",
      callback: sinon.spy()
    };
    const parent = new SampleGameComponent();
    const child = new SampleGameComponent();

    parent.addChild(child, [listener]);
    child.emit({ type: "EVENT" });

    chai.expect(listener.callback).to.have.been.called;
  });

  it("should ignore event listeners with different types", () => {
    const listener1: GameComponentEventListener = {
      type: "UNKNOWN",
      callback: sinon.spy()
    };
    const listener2: GameComponentEventListener = {
      type: "UNKNOWN2",
      callback: sinon.spy()
    };
    const parent = new SampleGameComponent();
    const child = new SampleGameComponent();

    parent.addChild(child, [listener1]);
    child.emit({ type: "EVENT" });

    chai.expect(listener1.callback).to.not.have.been.called;
    chai.expect(listener2.callback).to.not.have.been.called;
  });

  it("fire method should call registered callback", () => {
    const listener: GameComponentEventListener = {
      type: "EVENT",
      callback: sinon.spy()
    };

    const component = new SampleGameComponent();
    component.addEventListener(listener);

    component.fire({ type: "EVENT" });

    chai.expect(listener.callback).to.have.been.called;
  });
});
