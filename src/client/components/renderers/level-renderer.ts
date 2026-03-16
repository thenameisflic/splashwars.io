import { SplatRenderer } from "./";
import { GameConfig } from "../../../../game-config";
import {
  RankingItem,
  Arena,
  SerializablePlayer
} from "../../../shared/entities";
import { Team, ArenaStatus } from "../../../shared/enums";
import { TileUtils } from "../../../shared/utils";
import { Camera } from "./";
import { LazySvgLoader } from "../loaders";
import * as anime from "animejs";

export class LevelRenderer {
  private arenaMarkerLoader: LazySvgLoader;
  private animations: any[] = [];

  constructor(
    public camera: Camera,
    public ctx: CanvasRenderingContext2D,
    public effectsCtx: CanvasRenderingContext2D
  ) {
    this.arenaMarkerLoader = new LazySvgLoader(
      "/assets/img/arena-marker.svg",
      (doc, team) => {
        doc
          .getElementById("floodColor")
          .setAttribute("flood-color", GameConfig.teams[team].color);
        return doc;
      }
    );
  }

  draw(
    ranking: RankingItem[],
    arena: Arena,
    currentPlayer: SerializablePlayer
  ) {
    if (
      arena &&
      arena.status === ArenaStatus.ACTIVATED &&
      this.arenaMarkerLoader.isLoaded()
    ) {
      const height = GameConfig.arena.radius * 2 + 90;
      const width = height;

      let winningTeam = 1;
      if (ranking && ranking.length > 0) winningTeam = ranking[0].team;

      this.ctx.drawImage(
        this.arenaMarkerLoader.getImage(winningTeam),
        GameConfig.level.width / 2 - this.camera.x - width / 2,
        GameConfig.level.height / 2 - this.camera.y - height / 2,
        width,
        height
      );
    }
  }

  drawVictoryAnimation(team: Team, callback: Function) {
    const darkColor = GameConfig.teams[team].darkColor;
    const color = GameConfig.teams[team].color;
    const x = GameConfig.level.width / 2;
    const y = GameConfig.level.height / 2;
    const targetR = calcPageFillRadius(x, y);
    const rippleSize = Math.min(200, GameConfig.level.width * 0.4) * 2;
    const minCoverDuration = 750;

    const pageFill = new Circle({
      x,
      y,
      r: 0,
      fill: color,
      opacity: 1
    });
    const fillAnimation = anime({
      targets: pageFill,
      r: targetR,
      duration: Math.max(targetR / 2, minCoverDuration) * 2,
      opacity: 1,
      easing: "easeOutQuart",
      complete: () => {
        this.effectsCtx.clearRect(
          0,
          0,
          this.effectsCtx.canvas.width,
          this.effectsCtx.canvas.height
        );
        this.removeAnimation(fillAnimation);
      }
    });

    const fadeFillAnimation = anime({
      targets: pageFill,
      delay: Math.max(targetR / 2, minCoverDuration) * 3,
      opacity: 0,
      duration: Math.max(targetR / 2, minCoverDuration) * 2,
      easing: "easeOutExpo",
      complete: () => {
        this.removeAnimation(fadeFillAnimation);
        callback();
      }
    });

    var ripple = new Circle({
      x,
      y,
      r: 0,
      fill: darkColor,
      stroke: {
        width: 3,
        color: darkColor
      },
      opacity: 1
    });

    var rippleAnimation = anime({
      targets: ripple,
      r: rippleSize,
      opacity: 0,
      easing: "easeOutExpo",
      duration: 900 * 2,
      complete: () => this.removeAnimation(rippleAnimation)
    });

    var particles = [];
    for (var i = 0; i < 32; i++) {
      var particle = new Circle({
        x,
        y,
        fill: darkColor,
        r: anime.random(24, 48)
      });
      particles.push(particle);
    }
    var particlesAnimation = anime({
      targets: particles,
      x: function(particle) {
        return particle.x + anime.random(rippleSize, -rippleSize);
      },
      y: function(particle) {
        return particle.y + anime.random(rippleSize * 1.15, -rippleSize * 1.15);
      },
      r: 0,
      easing: "easeOutExpo",
      duration: anime.random(1000, 1300) * 2,
      complete: () => this.removeAnimation(particlesAnimation)
    });

    this.animations.push(
      fillAnimation,
      fadeFillAnimation,
      rippleAnimation,
      particlesAnimation
    );

    anime({
      targets: [],
      duration: Infinity,
      update: () => {
        this.effectsCtx.clearRect(
          0,
          0,
          this.effectsCtx.canvas.width,
          this.effectsCtx.canvas.height
        );
        this.animations.forEach(anim => {
          anim.animatables.forEach(animatable => {
            animatable.target.draw(this.effectsCtx);
          });
        });
      }
    });
  }

  removeAnimation(animation) {
    var index = this.animations.indexOf(animation);
    if (index > -1) this.animations.splice(index, 1);
  }
}

interface CircleStroke {
  color: string;
  width: number;
}

interface CircleOpts {
  x: number;
  y: number;
  fill: string;
  r: number;
  opacity?: number;
  stroke?: CircleStroke;
}

function calcPageFillRadius(x, y) {
  var l = Math.max(x - 0, GameConfig.level.width - x);
  var h = Math.max(y - 0, GameConfig.level.height - y);
  return Math.sqrt(Math.pow(l, 2) + Math.pow(h, 2));
}

function extend(a, b) {
  for (var key in b) {
    if (b.hasOwnProperty(key)) {
      a[key] = b[key];
    }
  }
  return a;
}

var Circle = function(opts) {
  extend(this, opts);
};

Circle.prototype.draw = function(ctx) {
  ctx.globalAlpha = this.opacity || 1;
  ctx.beginPath();
  ctx.arc(this.x, this.y, this.r, 0, 2 * Math.PI, false);
  if (this.stroke) {
    ctx.strokeStyle = this.stroke.color;
    ctx.lineWidth = this.stroke.width;
    ctx.stroke();
  }
  if (this.fill) {
    ctx.fillStyle = this.fill;
    ctx.fill();
  }
  ctx.closePath();
  ctx.globalAlpha = 1;
};
