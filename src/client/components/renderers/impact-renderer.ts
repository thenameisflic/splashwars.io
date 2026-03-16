import { Camera } from "./";
import { CtxQueue } from "./splat-renderer";

interface Impact {
  x: number;
  y: number;
  color: string;
  size: number;
}

export class ImpactRenderer {
  impacts: Impact[];
  ctxQueue: CtxQueue;

  constructor(public camera: Camera, ctx: CanvasRenderingContext2D) {
    this.impacts = [];
    this.ctxQueue = new CtxQueue(ctx, { lineWidth: 3, trail: false });
  }

  impact(x: number, y: number, color: string) {
    this.impacts.push({ x, y, color, size: 7 });
    this.impacts.push({ x, y, color, size: 3 });
  }

  drawImpacts() {
    let i = this.impacts.length;
    while (i--) {
      const impact = this.impacts[i];

      this.ctxQueue.add(impact.color, {
        x: impact.x - this.camera.x,
        y: impact.y - this.camera.y,
        size: impact.size
      });

      impact.size += 2;

      if (impact.size > 30) {
        this.impacts.splice(i, 1);
      }
    }
    this.ctxQueue.processItems();
  }
}
