import { Camera } from "./camera";
import { GameConfig } from "../../../../game-config";
import { Arena } from "../../../shared/entities";
import clientStore from "../../store";

const FastPool = require("fast-pool");

const SplatPool = new FastPool({
  name: "SplatPool",
  createObject: () => ({
    x: null,
    y: null,
    size: null,
    dx: null,
    dy: null,
    color: null,
    options: null
  })
});

interface Splat {
  x: number;
  y: number;
  size: number;
  dx: number;
  dy: number;
  color: string;
  options: SplatOptions;
}

export interface SplatOptions {
  scatter: number;
  consistency: number;
  size: number;
  noAnimation?: boolean;
  amount?: number;
}

export class SplatRenderer {
  private splats: Splat[] = [];
  private ctxQueue: CtxQueue;
  private sctxQueue: CtxQueue;
  private permaQueue: CtxQueue;

  constructor(
    public camera: Camera,
    public ctx: CanvasRenderingContext2D,
    public sctx: CanvasRenderingContext2D,
    public permaCtx: CanvasRenderingContext2D,
    public options: SplatOptions
  ) {
    this.ctxQueue = new CtxQueue(ctx);
    this.sctxQueue = new CtxQueue(sctx, {
      trail: true,
      lineWidth: 0
    });
    this.permaQueue = new CtxQueue(permaCtx, { trail: false, lineWidth: 0 });
    this.options.amount = this.options.amount ? this.options.amount : 30;
  }

  splat(
    x: number,
    y: number,
    color: string,
    dx = 0,
    dy = 0,
    customOptions?: SplatOptions
  ) {
    const options = customOptions || this.options;
    for (let i = 0; i < options.amount; i++) {
      const size = Math.random() * Math.PI;
      const dirX =
        (Math.random() < 0.5 ? 3 : -3) * (Math.random() * 3) * options.scatter;
      const dirY =
        (Math.random() < 0.5 ? 3 : -3) * (Math.random() * 3) * options.scatter;

      const splat = SplatPool.transfer();
      splat.x = x;
      splat.y = y;
      splat.dx = dirX + dx;
      splat.dy = dirY + dy;
      splat.size = size;
      splat.color = color;
      splat.options = options;
      this.splats.push(splat);
    }
  }

  drawSplats(opts: { drawToPermaCtx: boolean }) {
    let i = this.splats.length;
    while (i--) {
      const splat = this.splats[i];
      const x = splat.x;
      const y = splat.y;
      const size = splat.size;
      const options = splat.options;

      if (!options.noAnimation) {
        const splat2 = SplatPool.transfer();
        splat2.x = x - this.camera.x;
        splat2.y = y - this.camera.y;
        splat2.size = size * options.size;
        this.ctxQueue.add(splat.color, splat2);
      }

      splat.x -= splat.dx;
      splat.y -= splat.dy;
      splat.size -= 0.05;

      if (splat.size < 0.3 || Math.random() < options.consistency) {
        const circle = SplatPool.transfer();
        circle.x = x;
        circle.y = y;
        circle.size = size * options.size;
        this.sctxQueue.add(splat.color, circle);
        if (opts.drawToPermaCtx) {
          const permaCircle = SplatPool.transfer();
          permaCircle.x =
            x - GameConfig.level.width / 2 + this.permaCtx.canvas.width / 2;
          permaCircle.y =
            y - GameConfig.level.height / 2 + this.permaCtx.canvas.height / 2;
          permaCircle.size = size * options.size;
          this.permaQueue.add(splat.color, permaCircle);
        }
        this.splats.splice(i, 1);
      }
    }
    this.ctxQueue.processItems();
    this.sctxQueue.processItems();
    this.permaQueue.processItems();
  }
}

interface Circle {
  x: number;
  y: number;
  size: number;
}

interface CtxQueueOptions {
  lineWidth: number;
  trail: boolean;
}

export class CtxQueue {
  private items: { [color: string]: Circle[] } = {};

  constructor(
    public ctx: CanvasRenderingContext2D,
    public options?: CtxQueueOptions
  ) {
    if (!this.options) this.options = { lineWidth: 0, trail: false };
  }

  add(color: string, circle: Circle) {
    if (!this.items[color]) this.items[color] = [];
    this.items[color].push(circle);
  }

  processItems() {
    const originalFillStyle = this.ctx.fillStyle;
    const originalStrokeStyle = this.ctx.strokeStyle;
    const originalLineWidth = this.ctx.lineWidth;

    if (
      this.options.trail &&
      clientStore.getState().room.roomName === "arena"
    ) {
      this.ctx.fillStyle = "rgba(255, 255, 255, .06)";
      this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
    }

    for (let color in this.items) {
      if (this.items.hasOwnProperty(color)) {
        if (this.options.lineWidth > 0) {
          this.ctx.lineWidth = this.options.lineWidth;
          this.ctx.strokeStyle = color;
        }
        this.ctx.fillStyle = color;

        this.ctx.beginPath();
        let i = this.items[color].length;
        while (i--) {
          const c = this.items[color][i];
          // you need to sum c.size to that you don't have lines above the radius.
          // see: http://stackoverflow.com/questions/35076399/how-to-remove-the-radius-lines-in-html-canvas-when-drawing-a-circle-with-arc-in
          this.ctx.moveTo(c.x + c.size, c.y);
          this.ctx.arc(c.x, c.y, c.size, 0, 2 * Math.PI, false);
          this.items[color].splice(i, 1);
          SplatPool.takeBack(c);
        }
        if (this.options.lineWidth > 0) {
          this.ctx.stroke();
        } else this.ctx.fill();
      }
    }
    this.ctx.lineWidth = originalLineWidth;
    this.ctx.fillStyle = originalFillStyle;
    this.ctx.strokeStyle = originalStrokeStyle;
  }
}
