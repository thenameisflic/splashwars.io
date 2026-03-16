import * as Gamux from "../../../gamux";
import {
  RankingItem,
  PaintExplosion,
  User,
  PlaySection,
  PlayerConnectionData,
  ServerGameState,
  SerializablePlayer
} from "../../../shared/entities";
import { ArenaStatus } from "../../../shared/enums";
import {
  SplatRenderer,
  PlayerRenderer,
  LevelRenderer,
  BulletRenderer,
  ChatRenderer,
  Camera,
  UiRenderer,
  RankingRenderer,
  DroneRenderer,
  ExplosionRenderer,
  TutorialRenderer,
  PaintExplosionRenderer,
  CollectibleRenderer
} from "./";
import clientStore from "../../store";
import * as Events from "../../client-events";
import { GameConfig } from "../../../../game-config";
import { createHiDPICanvas } from "../../utils";
import { TileUtils } from "../../../shared/utils";
import * as anime from "animejs";
import { ToastFactory } from "../../toast-factory";

let canvas = null;
let shadow = null;
let perma = null;
let effects = null;
let foregroundEffects = null;

export class GameRenderer extends Gamux.GameComponent {
  private ctx: CanvasRenderingContext2D;
  private sctx: CanvasRenderingContext2D;
  private permaCtx: CanvasRenderingContext2D;
  private effectsCtx: CanvasRenderingContext2D;
  private fgEffectsCtx: CanvasRenderingContext2D;

  public camera: Camera;
  private levelRenderer: LevelRenderer;
  private bulletRenderer: BulletRenderer;
  private splatRenderer: SplatRenderer;
  private playerRenderer: PlayerRenderer;
  private chatRenderer: ChatRenderer;
  private uiRenderer: UiRenderer;
  private rankingRenderer: RankingRenderer;
  private droneRenderer: DroneRenderer;
  private collectibleRenderer: CollectibleRenderer;
  private explosionRenderer: ExplosionRenderer;
  private paintExplosionRenderer: PaintExplosionRenderer;
  private tutorialRenderer: TutorialRenderer;

  private highlight: PlayerHighlight;
  private currentPlayer: SerializablePlayer;
  private isEffectActive: boolean;

  constructor(
    gameContainerId: string,
    restartGame: (name: string, team: number) => any,
    public isMobile: boolean
  ) {
    super();
    const width = isMobile ? window.outerWidth : window.innerWidth;
    const height = isMobile ? window.outerHeight : window.innerHeight;
    if (!canvas) {
      const gameContainer = document.getElementById(gameContainerId);
      while (gameContainer.firstChild)
        gameContainer.removeChild(gameContainer.firstChild);
      canvas = createHiDPICanvas(width, height);
      gameContainer.appendChild(canvas);
      shadow = createHiDPICanvas(width, height);
      shadow.width = GameConfig.level.width;
      shadow.height = GameConfig.level.height;
      perma = createHiDPICanvas(width, height);
      perma.width = GameConfig.arena.radius * 2;
      perma.height = GameConfig.arena.radius * 2;
      effects = createHiDPICanvas(width, height);
      effects.width = GameConfig.level.width;
      effects.height = GameConfig.level.height;
      foregroundEffects = createHiDPICanvas(width, height);
    }
    this.ctx = canvas.getContext("2d");
    this.sctx = shadow.getContext("2d");
    this.permaCtx = perma.getContext("2d");
    this.effectsCtx = effects.getContext("2d");
    this.fgEffectsCtx = foregroundEffects.getContext("2d");

    const scale = isMobile ? GameConfig.mobile.scale : 1;
    this.camera = new Camera(
      parseInt(canvas.style.width.replace("px", "")),
      parseInt(canvas.style.height.replace("px", "")),
      scale,
      scale
    );
    this.levelRenderer = new LevelRenderer(
      this.camera,
      this.ctx,
      this.effectsCtx
    );
    this.splatRenderer = new SplatRenderer(
      this.camera,
      this.ctx,
      this.sctx,
      this.permaCtx,
      {
        size: 5.5,
        scatter: 0.13,
        consistency: 0.1,
        amount: GameConfig.renderer.paintAmount
      }
    );
    this.playerRenderer = new PlayerRenderer(
      this.camera,
      this.ctx,
      this.sctx,
      this.splatRenderer
    );
    this.droneRenderer = new DroneRenderer(
      this.camera,
      this.ctx,
      this.sctx,
      this.splatRenderer
    );
    this.collectibleRenderer = new CollectibleRenderer(this.camera, this.ctx);
    this.bulletRenderer = new BulletRenderer(this.camera, this.ctx, this.sctx);
    this.explosionRenderer = new ExplosionRenderer(
      this.camera,
      this.ctx,
      this.sctx,
      this.splatRenderer
    );
    this.paintExplosionRenderer = new PaintExplosionRenderer(
      this.splatRenderer
    );
    if (!this.isMobile) this.chatRenderer = new ChatRenderer();
    this.uiRenderer = new UiRenderer();
    this.rankingRenderer = new RankingRenderer();
    this.tutorialRenderer = new TutorialRenderer(isMobile);

    this.addEventListener({
      type: Events.NETWORK_ARENA_WINNER_TEAM_RECEIVED,
      callback: (evt: Events.NetworkArenaWinnerTeamReceived) => {
        this.isEffectActive = true;
        this.levelRenderer.drawVictoryAnimation(
          evt.team,
          () => (this.isEffectActive = false)
        );
      }
    });
  }

  hide() {
    this.chatRenderer.hide();
    this.rankingRenderer.hide();
    this.uiRenderer.hide();
    canvas.style.display = "none";
  }

  draw(
    state: ServerGameState,
    ranking: RankingItem[],
    deltaTime: number,
    playerId: number,
    paintExplosions: PaintExplosion[]
  ) {
    const currentPlayer = state.players.filter(p => p.id === playerId)[0];
    const arena = state.arena.find(
      a => a.roomName === clientStore.getState().room.roomName
    );
    if (currentPlayer) {
      this.camera.setPosition(
        currentPlayer.position.x -
          this.camera.width / 2 * 1 / this.camera.scaleX,
        currentPlayer.position.y -
          this.camera.height / 2 * 1 / this.camera.scaleY
      );
    }

    this.ctx.scale(this.camera.scaleX, this.camera.scaleY);
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.ctx.drawImage(
      shadow,
      0,
      0,
      shadow.width,
      shadow.height,
      -this.camera.x,
      -this.camera.y,
      shadow.width,
      shadow.height
    );

    this.levelRenderer.draw(ranking, arena, currentPlayer);

    if (arena && arena.status === ArenaStatus.ACTIVATED) {
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(
        GameConfig.level.width / 2 - this.camera.x,
        GameConfig.level.height / 2 - this.camera.y,
        GameConfig.arena.radius,
        0,
        6.28,
        false
      );
      this.ctx.clip();
      this.ctx.closePath();

      this.ctx.drawImage(
        perma,
        GameConfig.level.width / 2 - perma.width / 2 - this.camera.x,
        GameConfig.level.height / 2 - perma.height / 2 - this.camera.y,
        perma.width,
        perma.height
      );
      this.ctx.restore();
    } else {
      this.permaCtx.clearRect(
        0,
        0,
        this.permaCtx.canvas.width,
        this.permaCtx.canvas.height
      );
    }

    if (this.isEffectActive) {
      this.ctx.drawImage(
        effects,
        0,
        0,
        effects.width,
        effects.height,
        -this.camera.x,
        -this.camera.y,
        effects.width,
        effects.height
      );
    }

    this.splatRenderer.drawSplats({
      drawToPermaCtx: arena && arena.status === ArenaStatus.ACTIVATED
    });

    if (process.env.DEBUG_CELLS === "true") {
      state.cells.forEach((cell, index) => {
        const tilewidth = GameConfig.level.tilewidth;
        const tileheight = GameConfig.level.tileheight;

        const row = TileUtils.getRow(index);
        const column = TileUtils.getColumn(index);

        const x = column * tilewidth + tilewidth / 2;
        const y = row * tileheight + tileheight / 2;
        if (cell.team !== 0) {
          this.sctx.fillStyle = GameConfig.teams[cell.team].darkColor;
          this.sctx.fillRect(
            column * tilewidth,
            row * tileheight,
            tilewidth,
            tileheight
          );
        }
        this.sctx.fillText(`${index}: (${row},${column})`, x, y);
      });
    }

    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.bulletRenderer.draw(state.bullets);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);

    const { roomName } = clientStore.getState().room;
    this.droneRenderer.draw(
      currentPlayer,
      state.drones.filter(d => d.roomName === roomName),
      arena,
      deltaTime
    );
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.collectibleRenderer.draw(state.collectibles);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.paintExplosionRenderer.draw(paintExplosions);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.playerRenderer.draw(currentPlayer, state.players, arena, deltaTime);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.explosionRenderer.draw(state.explosions);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!this.isMobile) this.chatRenderer.draw(state.messages, state.players);
    this.uiRenderer.draw(currentPlayer, ranking, arena, deltaTime);
    this.rankingRenderer.draw(state.players, ranking, arena, deltaTime);

    //new PlayerHighlight().draw(this.ctx, currentPlayer.position.x - this.camera.x, currentPlayer.position.y - this.camera.y);
    if (currentPlayer && !this.highlight) {
      this.highlight = new PlayerHighlight(200, 200);
      anime
        .timeline()
        .add({ targets: this.highlight, delay: 1000 })
        .add({
          targets: this.highlight,
          duration: 2000,
          innerRadius: 1920,
          easing: "easeOutQuad",
          update: () => {
            this.fgEffectsCtx.clearRect(
              0,
              0,
              this.fgEffectsCtx.canvas.width,
              this.fgEffectsCtx.canvas.height
            );
            this.highlight.draw(this.fgEffectsCtx);
          },
          complete: () => {
            this.highlight.isDone = true;
          }
        });
    }

    if (currentPlayer && this.highlight) {
      this.highlight.playerX = currentPlayer.position.x - this.camera.x;
      this.highlight.playerY = currentPlayer.position.y - this.camera.y;
    }

    this.ctx.drawImage(
      foregroundEffects,
      0,
      0,
      foregroundEffects.width,
      foregroundEffects.height
    );

    this.currentPlayer = currentPlayer;
  }

  drawCoinCollectionEffect(
    gold: number,
    initialX: number,
    initialY: number,
    targetX: number,
    targetY: number
  ) {
    console.log({ initialX, initialY, targetX, targetY });
    const coins = [
      new Coin(initialX, initialY, Math.random() * Math.PI),
      new Coin(initialX, initialY, Math.random() * Math.PI),
      new Coin(initialX, initialY, Math.random() * Math.PI),
      new Coin(initialX, initialY, Math.random() * Math.PI),
      new Coin(initialX, initialY, Math.random() * Math.PI)
    ];
    const RIPPLE_SIZE = 100;
    const basicTimeline = anime.timeline();
    basicTimeline
      .add({
        targets: coins,
        duration: 400,
        easing: "easeOutExpo",
        x: coin => coin.x + anime.random(-RIPPLE_SIZE, RIPPLE_SIZE),
        y: coin => coin.y + anime.random(-RIPPLE_SIZE, RIPPLE_SIZE),
        update: () => {
          this.fgEffectsCtx.clearRect(
            0,
            0,
            this.fgEffectsCtx.canvas.width,
            this.fgEffectsCtx.canvas.height
          );
          coins.forEach(c => c.draw(this.fgEffectsCtx));
        }
      })
      .add({
        targets: coins,
        duration: 400,
        x: this.currentPlayer
          ? this.currentPlayer.position.x -
            this.camera.x +
            GameConfig.tank.width / 2
          : targetX,
        y: this.currentPlayer
          ? this.currentPlayer.position.y -
            this.camera.y +
            GameConfig.tank.width / 2
          : targetY,
        easing: "easeInCubic",
        update: () => {
          coins.forEach(c => c.draw(this.fgEffectsCtx));
        },
        complete: () => {
          ToastFactory.logPosition("right v-center").log(
            `<div class='d-flex align-items-center'><img src='/assets/img/items/coin.svg'/><h3 class='ml-2'>+${gold}</h3></div>`
          );
          this.fgEffectsCtx.clearRect(
            0,
            0,
            this.fgEffectsCtx.canvas.width,
            this.fgEffectsCtx.canvas.height
          );
        }
      });
  }
}

class Coin {
  constructor(public x, public y, public dirRadians) {}

  draw(ctx: CanvasRenderingContext2D) {
    const COIN_RADIUS = 6;
    const COIN_OUTLINE = 2;
    const { x, y } = this;
    ctx.beginPath();
    ctx.arc(x, y, COIN_RADIUS + COIN_OUTLINE, 0, Math.PI * 2);
    ctx.fillStyle = "#000";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, COIN_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = "gold";
    ctx.fill();
  }
}

class PlayerHighlight {
  public isDone = false;
  constructor(
    public playerX: number,
    public playerY: number,
    public innerRadius = 55
  ) {}

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(
      this.playerX + 20,
      this.playerY + 20,
      this.innerRadius,
      0,
      6.28,
      false
    );
    ctx.rect(canvas.width, 0, -canvas.width, canvas.height);
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fill();
    ctx.restore();
  }
}
