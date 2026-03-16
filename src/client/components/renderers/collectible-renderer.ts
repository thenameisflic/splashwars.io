import { Camera } from "./";
import { LazySvgLoader } from "../loaders";
import { Collectible } from "../../../shared/entities";
import { GameConfig } from "../../../../game-config";
import clientStore from "../../store";

export class CollectibleRenderer {
  itemLoaders: { [id: number]: LazySvgLoader };

  constructor(private camera: Camera, public ctx: CanvasRenderingContext2D) {
    this.itemLoaders = {};
    GameConfig.items.forEach(item => {
      this.itemLoaders[item.id] = new LazySvgLoader(
        item.image,
        (doc: Document, team: number) => doc
      );
    });
  }

  draw(collectibles: Collectible[]) {
    collectibles.forEach(c => {
      const loader = this.itemLoaders[c.itemId];
      if (!loader.isLoaded()) return;
      const item = GameConfig.items[c.itemId];

      const width = GameConfig.collectible.width;
      const height = GameConfig.collectible.height;

      this.ctx.setTransform(1, 0, 0, 1,
        c.position.x + width / 2 - this.camera.x,
        c.position.y + height / 2 - this.camera.y
      );
      this.ctx.drawImage(loader.getImage(0), -width / 2, -height / 2, width, height);
    });
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}
