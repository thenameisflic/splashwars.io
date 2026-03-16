import { GameConfig } from "../../../game-config";

export class LazySvgLoader {
  private source: Document;
  private img: HTMLImageElement;
  private loadedImgs: HTMLImageElement[] = [];

  constructor(
    public src: string,
    public editFunction: (doc: Document, team: number) => Document
  ) {
    fetch(src)
      .then(response => response.text())
      .then(response => {
        this.source = new DOMParser().parseFromString(response, "text/xml");
        const str = new XMLSerializer().serializeToString(this.source);
        const src = "data:image/svg+xml;base64," + btoa(str);
        this.img = new Image();
        this.img.src = src;
      });
  }

  isLoaded() {
    return !!this.img;
  }

  getImage(team: number): HTMLImageElement {
    if (team == null) {
      return this.img;
    }
    if (!this.loadedImgs[team]) {
      const color = GameConfig.teams[team].color;
      const edited = this.editFunction(this.source, team);
      const str = new XMLSerializer().serializeToString(edited);
      const src = "data:image/svg+xml;base64," + btoa(str);
      const img = new Image();
      img.src = src;
      this.loadedImgs[team] = img;
    }
    return this.loadedImgs[team];
  }
}
