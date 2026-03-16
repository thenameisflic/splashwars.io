import {
  SerializablePlayer,
  Cell,
  RankingItem,
  User,
  Arena
} from "../../../shared/entities";
import { ArenaStatus } from "../../../shared/enums";
import { GameConfig } from "../../../../game-config";
import { AuthManager } from "../../auth-manager";
import clientStore from "../../store";

const RENDER_COOLDOWN = 0.25;

export class RankingRenderer {
  container: HTMLElement;
  renderCooldown: number = RENDER_COOLDOWN;

  constructor() {
    document.getElementById("rankingRenderer").style.display = "block";
    this.container = document.getElementById("rankingRendererItemsContainer");
  }

  hide() {
    document.getElementById("rankingRenderer").style.display = "none";
  }

  draw(
    players: SerializablePlayer[],
    ranking: RankingItem[],
    arena: Arena,
    deltaTime: number
  ) {
    if (this.renderCooldown >= 0) {
      this.renderCooldown -= deltaTime / 1000;
      return;
    }

    this.renderCooldown = RENDER_COOLDOWN;

    if (!ranking) return;

    for (let i = 0; i < this.container.children.length; i++) {
      const child = <HTMLElement>this.container.children[i];
      // clear the element
      const nameSpan = <HTMLElement>child.children[0];
      const percentSpan = <HTMLElement>child.children[1];
      nameSpan.innerText = "";
      percentSpan.innerText = "";

      if (!ranking[i]) return;
      child.style.color = GameConfig.teams[ranking[i].team].color;
      const name = players
        .filter(p => p.team === ranking[i].team)
        .map(p => p.name)
        .join(" / ");
      nameSpan.innerText = name;
      if (
        clientStore.getState().room.roomName === "classic" ||
        (arena && arena.status === ArenaStatus.ACTIVATED)
      )
        percentSpan.innerText = `${String(ranking[i].percentage)}% - ${String(
          ranking[i].kills
        )} K`;
      else percentSpan.innerText = `${String(ranking[i].kills)} K`;
    }
  }
}
