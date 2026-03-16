import { GameConfig } from "../../../../game-config";
import { clamp } from "../../../shared/utils";

export class Camera {
  x = 0;
  y = 0;

  constructor(
    public width: number,
    public height: number,
    public scaleX: number,
    public scaleY: number
  ) {}

  setPosition(x: number, y: number) {
    this.x = clamp(x, 0, GameConfig.level.width - this.width / this.scaleX);
    this.y = clamp(y, 0, GameConfig.level.height - this.height / this.scaleY);
  }

  isVisible(x: number, y: number, tolerance?: number) {
    const x1 = this.x - tolerance;
    const x2 = this.x + tolerance;
    const y1 = this.y - tolerance;
    const y2 = this.y + tolerance;
    return (
      x > x1 &&
      y > y1 &&
      x < x2 + this.width * 1 / this.scaleX &&
      y < y2 + this.height * 1 / this.scaleY
    );
  }
}
