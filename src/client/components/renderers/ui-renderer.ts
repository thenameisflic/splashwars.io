import { PlayerStatusFlag, ArenaStatus } from "../../../shared/enums";
import {
  SerializablePlayer,
  Cell,
  RankingItem,
  Arena
} from "../../../shared/entities";
import { GameConfig } from "../../../../game-config";
import { ProgressBar } from "./";
const RENDER_COOLDOWN = 0.25;
const TURBO_RENDER_COOLDOWN = 0.025;

export class UiRenderer {
  container: HTMLElement;
  weaponName: HTMLElement;
  shipName: HTMLElement;
  expContainer: HTMLElement;
  accPaintContainer: HTMLElement;
  percentageIndicators: NodeListOf<HTMLElement>;
  expIndicatorBar: ProgressBar;
  accPaintIndicatorBar: ProgressBar;
  turboBar: ProgressBar;
  renderCooldown: number = RENDER_COOLDOWN;
  turboRenderCooldown: number = TURBO_RENDER_COOLDOWN;
  turboBarContainer: HTMLElement;

  constructor() {
    this.container = document.getElementById("uiRenderer");
    this.container.style.display = "flex";
    this.percentageIndicators = <NodeListOf<
      HTMLElement
    >>document.querySelectorAll(".uiRendererPercentage");
    const expBarContainer = document.getElementById(
      "uiRendererExpBarContainer"
    );
    while (expBarContainer.firstChild)
      expBarContainer.removeChild(expBarContainer.firstChild);
    const accPaintContainer = document.getElementById(
      "uiRendererAccPaintContainer"
    );
    while (accPaintContainer.firstChild)
      accPaintContainer.removeChild(accPaintContainer.firstChild);
    const turboBarEl = document.getElementById("uiRendererTurboBar");
    while (turboBarEl.firstChild) turboBarEl.removeChild(turboBarEl.firstChild);
    this.expIndicatorBar = new ProgressBar(expBarContainer);
    this.accPaintIndicatorBar = new ProgressBar(accPaintContainer);
    this.turboBar = new ProgressBar(turboBarEl);
    this.weaponName = document.getElementById("uiRendererWeaponName");
    this.shipName = document.getElementById("uiRendererShipName");
    this.expContainer = document.getElementById("uiRendererExpContainer");
    this.turboBarContainer = document.getElementById(
      "uiRendererTurboBarContainer"
    );
  }

  hide() {
    this.container.style.display = "none";
    this.expIndicatorBar.hide();
  }

  draw(
    currentPlayer: SerializablePlayer,
    ranking: RankingItem[],
    arena: Arena,
    deltaTime: number
  ) {
    if (this.turboRenderCooldown >= 0) {
      this.turboRenderCooldown -= deltaTime / 1000;
    } else {
      if (currentPlayer) {
        let turboPercentage =
          currentPlayer.remainingTurbo / GameConfig.tank.maxTurbo * 100;
        if (turboPercentage >= 97) turboPercentage = 97;
        if (turboPercentage < 5) this.turboBarContainer.classList.add("shake");
        else if (turboPercentage > 5)
          this.turboBarContainer.classList.remove("shake");
        this.turboBar.go(turboPercentage);
        this.turboRenderCooldown = TURBO_RENDER_COOLDOWN;

        const color = GameConfig.teams[currentPlayer.team].color;
        const darkColor = GameConfig.teams[currentPlayer.team].darkColor;
        if (
          currentPlayer &&
          currentPlayer.statusMask.has(PlayerStatusFlag.SPED_UP)
        ) {
          this.turboBar.setStyle({
            background: `repeating-linear-gradient(-45deg,${color},${color} 20px,${darkColor} 20px,${darkColor} 40px)`,
            backgroundSize: "56px 56px",
            animation: "slide 2s infinite linear forwards"
          });
        } else {
          this.turboBar.setStyle({
            background: color
          });
        }
      }
    }

    if (this.renderCooldown >= 0) {
      this.renderCooldown -= deltaTime / 1000;
      return;
    }
    this.renderCooldown = RENDER_COOLDOWN;

    if (!currentPlayer || !ranking) return;

    const playerRanking = ranking.filter(r => r.team === currentPlayer.team)[0];
    if (!playerRanking) return;

    for (let i = this.percentageIndicators.length - 1; i >= 0; i--) {
      const percentageIndicator = this.percentageIndicators[i];
      if (arena.status === ArenaStatus.DEACTIVATED) {
          percentageIndicator.innerText = "";
      } else {
        percentageIndicator.innerText = playerRanking.percentage.toFixed(2) + "%";
        if (Math.floor(playerRanking.percentage) % 5 === 0)
          percentageIndicator.classList.add("rubberBand");
        if (Math.floor(playerRanking.percentage) % 7 === 0)
          percentageIndicator.classList.remove("rubberBand");
        percentageIndicator.style.color =
          GameConfig.teams[currentPlayer.team].color;
        percentageIndicator.style["-webkit-text-stroke"] = "2px white";
      }
    }

    let percentage = 0;
    const evolution = GameConfig.evolution[currentPlayer.fireType];
    if (
      currentPlayer.experience !== null &&
      currentPlayer.experience !== undefined
    ) {
      percentage =
        Math.floor(currentPlayer.experience / evolution.experience * 100) - 0.5;
      if (percentage < 10) {
        this.expContainer.classList.add("bounce");
        percentage = 10;
      } else {
        this.expContainer.classList.remove("bounce");
      }
    } else {
      percentage = 10;
    }
    this.expIndicatorBar.go(percentage);
    if (percentage >= 75 && evolution.nextFireType)
      this.expIndicatorBar.setStyle({
        background: "url(/assets/img/rainbow.gif) 100%"
      });
    else
      this.expIndicatorBar.setStyle({
        background: GameConfig.teams[currentPlayer.team].color
      });

    this.weaponName.innerText = evolution.name;

    // Retrieve the ship name
    const ship = GameConfig.ships[currentPlayer.shipType];
    this.shipName.innerText = `${ship.name} Level ${currentPlayer.shipLevel +
      1}`;

    // Update accumulated paint bar
    let accPaintPercentage =
      currentPlayer.accumulatedPaint / GameConfig.shield.shieldThreshold * 100 -
      0.5;
    if (accPaintPercentage < 5) accPaintPercentage = 5;
    this.accPaintIndicatorBar.go(accPaintPercentage);
    this.accPaintIndicatorBar.setStyle({
      background: GameConfig.teams[currentPlayer.team].darkColor
    });
  }
}
