import * as extend from "extend";
import * as Gamux from "../../gamux";
import * as Events from "../client-events";
import { AuthManager } from "../auth-manager";
import { ToastFactory } from "../toast-factory";
import * as Actions from "../../shared/actions";
import * as ClientActions from "../store/actions";
import * as Watchers from "../../shared/watchers";
import { GameNetwork, GameInput, GameRenderer } from "./";
import { createStore } from "../../gamux";
import { GameConfig } from "../../../game-config";
import {
  GameLoop,
  ScoreCalculator,
  checkStatus,
  getGold
} from "../../shared/utils";
import {
  DroneStatusFlag,
  PlayerStatusFlag,
  Team,
  SourceType,
  ArenaStatus
} from "../../shared/enums";
import {
  Player,
  PlayerConnectionData,
  SerializablePlayer,
  SerializableProjectile,
  Drone,
  RankingItem,
  PaintExplosion,
  SerializableCollectible,
  User,
  PlaySection
} from "../../shared/entities";
import { PlayerStatusMask, DroneStatusMask } from "../../shared/masks";
import reducer from "../../shared/reducers";
import {
  isMobile,
  getParameterByName,
  flattenObject,
  createCustomSelect
} from "../utils";
import clientStore, { ClientStoreState } from "../store";
import { Store } from "redux";
import { h, Component, render } from "preact";
import menuStore from "../menu/src/Store";
import Menu from "../menu";

declare var OneSignal: any;
declare var ga: any;
declare var drift: any;
const basicModal = require("../vendor/basicmodal");
const GAME_INPUT_INTERVAL = 0.1;

const Stats = require("stats.js");
let stats = null;

interface UserCredentials {
  fb: any;
  token: string;
  user: User;
}

export class Game extends Gamux.GameComponent {
  store = null;
  gameNetwork: GameNetwork;
  gameRenderer: GameRenderer;
  gameInput: GameInput;
  ranking: RankingItem[];
  playSectionId: string;
  gameInputCooldown = GAME_INPUT_INTERVAL;
  disconnectEvent: EventListener;
  paintExplosionsRenderQueue: PaintExplosion[] = [];

  constructor(
    public gameContainerId: string,
    public playerConnectionData: PlayerConnectionData,
    socket: WebSocket,
    public onDefeat: (name: string, team: number) => any,
    public __: (str: string) => string,
    public credentials: UserCredentials,
    showMenu = false,
    tab?: string
  ) {
    super();

    this.store = null;
    this.gameRenderer = new GameRenderer(
      gameContainerId,
      (name: string, team: number) => {
        document.getElementById("inventoryForm").style.display = "none";
        document.removeEventListener("visibilitychange", this.disconnectEvent);
        onDefeat(name, team);
      },
      isMobile()
    );

    if (window) {
      const options = {
        actionsBlacklist: [Actions.WORLD_STEP]
      };
      this.store = createStore(
        reducer,
        (<any>window).__REDUX_DEVTOOLS_EXTENSION__ &&
          (<any>window).__REDUX_DEVTOOLS_EXTENSION__(options)
      );
    } else this.store = createStore(reducer);

    this.gameNetwork = new GameNetwork(
      process.env.SOCKET_HOST,
      process.env.SOCKET_PORT,
      socket,
      { token: credentials.token }
    );

    // process.env is injected by webpack.DefinePlugin
    OneSignal.push([
      "sendTags",
      {
        username: playerConnectionData.name,
        userId: playerConnectionData.userId
      }
    ]);
    if (showMenu) {
      this.showMenu();
    } else {
      let respawnPlayerEvent: Events.RespawnPlayerEvent = {
        type: Events.RESPAWN_PLAYER,
        connectionData: playerConnectionData
      };
      this.gameNetwork.fire(respawnPlayerEvent);
    }

    setTimeout(() => {
      const { players, arena } = this.store.getState();
      const { roomName } = clientStore.getState().room;
      if (
        roomName === "arena" &&
        players.length < GameConfig.arena.minimumPlayers &&
        arena.find(a => a.roomName === roomName).status ===
          ArenaStatus.DEACTIVATED
      ) {
        ToastFactory.delay(0)
          .maxLogItems(1)
          .logPosition("bottom left")
          .log(`<div class="row" id="alertNotEnoughPlayers">
        <div class="column" style="text-align: left;">
        <h3 class="mb-4 mt-0">There are not enough players to play Arena mode.</h3>
        <p class="m-0">We need at least ${
          GameConfig.arena.minimumPlayers
        }. Call you friends!</p>
        </div>
        </div>`);
      }
    }, 3000);

    if (getParameterByName("fps")) {
      stats = new Stats();
      stats.showPanel(0);
      document.body.appendChild(stats.dom);
    }

    this.addChild(this.gameNetwork, [
      {
        type: Events.NETWORK_PLAYER_RECEIVED,
        callback: (event: Events.NetworkPlayerReceivedEvent) => {
          let action: Actions.AddPlayerAction = {
            type: Actions.ADD_PLAYER,
            player: event.player
          };
          this.store.dispatch(action);
          const elm = document.getElementById("alertNotEnoughPlayers");
          if (
            this.store.getState().players.length >=
              GameConfig.arena.minimumPlayers &&
            elm
          )
            elm.parentElement.remove();
        }
      },
      {
        type: Events.NETWORK_PLAYER_ID_RECEIVED,
        callback: (event: Events.NetworkPlayerIdReceivedEvent) => {
          let action: Actions.SetPlayerIdAction = {
            type: Actions.SET_PLAYER_ID,
            playerId: event.playerId
          };
          this.store.dispatch(action);
          this.onPlayerIdReceived(event.playerId);
        }
      },
      {
        type: Events.NETWORK_PLAYER_UPDATED,
        callback: (event: Events.NetworkPlayerUpdatedEvent) => {
          let action: Actions.UpdatePlayerAction = {
            type: Actions.UPDATE_PLAYER,
            player: event.player
          };
          this.store.dispatch(action);
        }
      },
      {
        type: Events.NETWORK_CELL_UPDATED,
        callback: (event: Events.NetworkCellUpdatedEvent) => {
          let action: Actions.UpdateCellAction = {
            type: Actions.UPDATE_CELL,
            cell: event.cell
          };
          this.store.dispatch(action);
        }
      },
      {
        type: Events.NETWORK_BULLET_RECEIVED,
        callback: (event: Events.NetworkBulletReceivedEvent) => {
          const source = this.getSource(
            event.bullet.sourceType,
            event.bullet.sourceId
          );

          let action: Actions.AddBulletAction = {
            type: Actions.ADD_BULLET,
            bullet: {
              ...event.bullet,
              roomName: clientStore.getState().room.roomName
            }
          };
          this.store.dispatch(action);
        }
      },
      {
        type: Events.NETWORK_CHAT_MESSAGE_RECEIVED,
        callback: (event: Events.NetworkChatMessageReceivedEvent) => {
          let action: Actions.AddChatMessageAction = {
            type: Actions.ADD_CHAT_MESSAGE,
            message: event.message
          };
          this.store.dispatch(action);
        }
      },
      {
        type: Events.NETWORK_DRONE_UPDATED,
        callback: (event: Events.NetworkDroneUpdatedEvent) => {
          const action: Actions.UpdateDroneAction = {
            type: Actions.UPDATE_DRONE,
            drone: event.drone
          };
          this.store.dispatch(action);
        }
      },
      {
        type: Events.NETWORK_RANKING_UPDATED,
        callback: (event: Events.NetworkRankingUpdatedEvent) => {
          this.ranking = JSON.parse(JSON.stringify(event.ranking));
        }
      },
      {
        type: Events.NETWORK_EXPLOSION_RECEIVED,
        callback: (event: Events.NetworkExplosionReceivedEvent) => {
          const source = this.getSource(
            event.explosion.sourceType,
            event.explosion.sourceId
          );
          const action: Actions.AddExplosionAction = {
            type: Actions.ADD_EXPLOSION,
            explosion: {
              ...event.explosion,
              roomName: clientStore.getState().room.roomName
            }
          };
          this.store.dispatch(action);
        }
      },
      {
        type: Events.NETWORK_PLAY_SECTION_ID_RECEIVED,
        callback: (event: Events.NetworkPlaySectionIdReceived) => {
          this.playSectionId = event.playSectionId;
        }
      },
      {
        type: Events.NETWORK_COLLECTIBLE_RECEIVED,
        callback: (event: Events.NetworkCollectibleReceived) => {
          const action: Actions.AddCollectible = {
            type: Actions.ADD_COLLECTIBLE,
            collectible: {
              ...event.collectible,
              roomName: clientStore.getState().room.roomName,
              collidingWith: null
            }
          };
          this.store.dispatch(action);
        }
      },
      {
        type: Events.NETWORK_MEDAL_RECEIVED,
        callback: async (event: Events.NetworkMedalReceived) => {
          const { userId } = await AuthManager.checkLoginStatus();
          if (userId === event.userId) {
            const medal = GameConfig.medals.find(m => m.id === event.medalId);
            ToastFactory.delay(5000).logPosition("bottom center")
              .log(`<div class="row">
                  <img src="${medal.image}" class="mr-8">
                  <div class="column" style="text-align: left;">
                  <h3 class="mb-1 mt-0 inverse-color">Medal Obtained</h3>
                  <p class="m-0 inverse-color">${medal.name}</p>
                  </div>
                  </div>`);
            const user = await AuthManager.me();
            const userMedals = user.medals || [];
            // We do this to make sure that the received medal is inside the array,
            // since we might actually receive old user data in AuthManager.me
            user.medals =
              userMedals.indexOf(event.medalId) >= 0
                ? user.medals
                : [event.medalId, ...userMedals];
          }
        }
      },
      {
        type: Events.NETWORK_SESSION_ID_RECEIVED,
        callback: (event: Events.NetworkSessionIdReceived) => {
          sessionStorage.setItem("sessionId", event.sessionId);
        }
      },
      {
        type: Events.NETWORK_ARENA_STATUS_RECEIVED,
        callback: (event: Events.NetworkArenaStatusReceived) => {
          const action: Actions.SetArenaStatusAction = {
            type: Actions.SET_ARENA_STATUS,
            status: event.status,
            roomName: clientStore.getState().room.roomName
          };
          this.store.dispatch(action);
        }
      },
      {
        type: Events.NETWORK_ARENA_WINNER_TEAM_RECEIVED,
        callback: (event: Events.NetworkArenaWinnerTeamReceived) => {
          const players = this.store
            .getState()
            .players.filter(p => p.team === event.team);
          const team = GameConfig.teams[event.team];
          let message = "";
          if (players.length === 0) return;
          if (players.length === 1)
            message = players[0].name + " has dominated the arena!";
          else {
            message = `The ${team.name} team has dominated the arena!`;
          }
          ToastFactory.delay(8000).logPosition("bottom center")
            .log(`<div class="row">
                  <div class="mr-8 animated rubberBand infinite" style="font-size: 38px; color: ${
                    team.color
                  };">100%</div>
                  <div class="column" style="text-align: left;">
                  <h3 class="mb-4 mt-0">${message}</h3>
                  <p class="m-0">A new round begins in a few seconds.</p>
                  </div>
                  </div>`);
          this.gameRenderer.fire(event);
        }
      },
      {
        type: Events.NETWORK_ROOM_RECEIVED,
        callback: (event: Events.NetworkRoomReceived) => {
          const action: ClientActions.SetRoomName = {
            type: ClientActions.SET_ROOM,
            roomName: event.room.name
          };
          clientStore.dispatch(action);
        }
      }
    ]);
  }

  onPlayerIdReceived(playerId: number) {
    const gameLoop = new GameLoop();
    let dt = 0;

    document
      .querySelectorAll(".btnBackToMenu")
      .forEach((btn: HTMLAnchorElement) => {
        btn.onclick = () => {
          const e: Events.NotifyPlayerLeftPage = {
            type: Events.NOTIFY_PLAYER_LEFT_PAGE,
            playerId
          };
          this.gameNetwork.fire(e);
          this.stop(gameLoop, this.__("You left the game!"), {
            prefilledValue: ""
          });
        };
      });

    gameLoop.setUpdate(deltaTime => {
      const player = this.store
        .getState()
        .players.filter(p => p.id === playerId)[0];
      let isInterval = false;
      if (this.gameInputCooldown <= 0) {
        this.gameInput.update(player);
        this.gameInputCooldown = GAME_INPUT_INTERVAL;
      } else {
        this.gameInputCooldown -= deltaTime / 1000;
      }

      let action: Actions.WorldStepAction = {
        type: Actions.WORLD_STEP,
        deltaTime,
        players: this.store.getState().players,
        drones: this.store.getState().drones,
        isInterval
      };

      setTimeout(() => this.store.dispatch(action), 0);
      dt = deltaTime;
    });

    gameLoop.setDraw(() => {
      stats && stats.begin();
      this.gameRenderer.draw(
        this.store.getState(),
        this.ranking,
        dt,
        playerId,
        this.paintExplosionsRenderQueue
      );
      stats && stats.end();
    });

    gameLoop.start();

    this.gameInput = new GameInput(
      this.gameRenderer.camera,
      playerId,
      isMobile()
    );
    this.addChild(this.gameInput, [
      {
        type: Events.PRESSED_KEY,
        callback: (event: Events.PressedKeyEvent) => {
          this.gameNetwork.fire(event);
        }
      },
      {
        type: Events.RELEASED_KEY,
        callback: (event: Events.ReleasedKeyEvent) => {
          this.gameNetwork.fire(event);
        }
      },
      {
        type: Events.TYPED_MESSAGE,
        callback: (event: Events.TypedMessageEvent) => {
          const evt: Events.NotifyPlayerTypedMessage = {
            type: Events.NOTIFY_PLAYER_TYPED_MESSAGE,
            message: {
              playerId: event.playerId,
              content: event.message
            }
          };
          this.gameNetwork.fire(evt);
        }
      }
    ]);

    this.addEventListener({
      type: Events.NETWORK_COLLECTIBLE_OBTAINED,
      callback: (event: Events.NetworkCollectibleObtained) => {
        console.log(event);
        const collectible = <SerializableCollectible>this.store
          .getState()
          .collectibles.find(c => c.id === event.collectibleId);
        if (
          collectible &&
          event.obtainerId === playerId &&
          collectible.itemId !== GameConfig.tank.healthPackId
        ) {
          const item = GameConfig.items[collectible.itemId];
          const el = document.createElement("img");
          el.src = item.image;
          el.classList.add("collectible-icon", "animated");
          el.style.position = "fixed";
          el.setAttribute("data-collectible-id", collectible.id.toString());
          el.style.top = `${collectible.position.y -
            this.gameRenderer.camera.y}px`;
          el.style.left = `${collectible.position.x -
            this.gameRenderer.camera.x}px`;
          el.style.zIndex = "30000";
          el.style.transition = "all .5s";
          el.style.width = GameConfig.collectible.width + "px";
          el.style.height = GameConfig.collectible.height + "px";
          document.body.appendChild(el);
          setTimeout(() => {
            const itemBar = document.getElementById("uiRendererItemBar");
            const player = this.store
              .getState()
              .players.filter(p => p.id === playerId)[0];
            const rect = itemBar.getBoundingClientRect();
            el.style.top = `${rect.top}px`;
            if (player)
              el.style.left = `${rect.left +
                32 * (player.collectibles.length - 1)}px`;
            setTimeout(() => {
              el.style.position = "static";
              el.remove();
              itemBar.appendChild(el);
            }, 500);
          });
        }
        const action: Actions.ObtainCollectible = {
          type: Actions.OBTAIN_COLLECTIBLE,
          collectibleId: event.collectibleId, 
          obtainerId: event.obtainerId,
          itemId: collectible.itemId
        };
        this.store.dispatch(action);
      }
    });

    this.addEventListener({
      type: Events.NETWORK_PROJECTILE_HIT,
      callback: (event: Events.NetworkProjectileHitEvent) => {
        const weaponSpecialistSkill = GameConfig.skills.find(s => s.id === 14); // Weapon Specialist
        if (event.playerId) {
          const projectile = event.projectile;
          const currentPlayer = <SerializablePlayer>this.store
            .getState()
            .players.find(p => p.id === playerId);
          if (
            playerId === projectile.sourceId &&
            projectile.sourceType === SourceType.PLAYER
          ) {
            let expAmount = GameConfig.expRates.hitPlayer;
            if (
              currentPlayer &&
              currentPlayer.skills[1] &&
              currentPlayer.skills[1].id === weaponSpecialistSkill.id
            )
              expAmount *= weaponSpecialistSkill.data.multiplier;
            const action: Actions.IncreasePlayerExperienceAction = {
              type: Actions.INCREASE_PLAYER_EXPERIENCE_ACTION,
              playerId,
              amount: expAmount
            };
            this.store.dispatch(action);
            const playerHit = <SerializablePlayer>this.store
              .getState()
              .players.find(p => p.id === event.playerId);

            if (
              playerHit &&
              playerHit.health < GameConfig.tank.damage &&
              currentPlayer
            ) {
              const { x, y } = this.gameRenderer.camera;
              this.gameRenderer.drawCoinCollectionEffect(
                getGold(currentPlayer.kills + 1),
                playerHit.position.x - x,
                playerHit.position.y - y,
                currentPlayer.position.x - x,
                currentPlayer.position.y - y
              );
            }
          }
          const action: Actions.ProjectileHitPlayerAction = {
            type: Actions.PROJECTILE_HIT_PLAYER,
            playerId: event.playerId,
            projectile
          };
          this.store.dispatch(action);

          if (
            playerId === event.playerId &&
            !this.store.getState().players.find(p => p.id === playerId)
          ) {
            if (
              !currentPlayer ||
              !currentPlayer.statusMask.has(PlayerStatusFlag.SHIELDED)
            ) {
              this.stop(gameLoop, this.__("You got shot!"), {
                prefilledValue: (currentPlayer || { name: "" }).name
              });
            }
          }

          this.paintExplosionsRenderQueue.push({
            position: projectile.position,
            team: projectile.team,
            impact: 17,
            repeatAmount: 4
          });
        } else if (event.droneId === 0 || event.droneId) {
          const projectile = event.projectile;
          if (
            playerId === projectile.sourceId &&
            projectile.sourceType === SourceType.PLAYER
          ) {
            const currentPlayer = <SerializablePlayer>this.store
              .getState()
              .players.find(p => p.id === playerId);
            let expAmount = GameConfig.expRates.hitDrone;
            if (
              currentPlayer &&
              currentPlayer.skills[1] &&
              currentPlayer.skills[1].id === weaponSpecialistSkill.id
            )
              expAmount *= weaponSpecialistSkill.data.multiplier;
            const action: Actions.IncreasePlayerExperienceAction = {
              type: Actions.INCREASE_PLAYER_EXPERIENCE_ACTION,
              playerId,
              amount: expAmount
            };
            this.store.dispatch(action);
          }
          const drone = this.store
            .getState()
            .drones.find(d => d.id === event.droneId);
          const action: Actions.ProjectileHitDroneAction = {
            type: Actions.PROJECTILE_HIT_DRONE,
            droneId: event.droneId,
            droneRotation: event.droneRotation,
            projectile,
            droneStatusMask: drone.statusMask.set(DroneStatusFlag.ACTIVE)
          };
          this.store.dispatch(action);
          this.paintExplosionsRenderQueue.push({
            position: projectile.position,
            team: projectile.team,
            impact: 3,
            repeatAmount: 1
          });
        }
      }
    });

    this.addEventListener({
      type: Events.NETWORK_DRONE_HIT_PLAYER,
      callback: (event: Events.NetworkDroneHitPlayerEvent) => {
        if (playerId === event.playerId) {
          const player = this.store
            .getState()
            .players.filter(p => p.id === event.playerId)[0];
          this.stop(gameLoop, this.__("You ran into a drone!"), {
            prefilledValue: player.name
          });
        }
        let action: Actions.DroneHitPlayerAction = {
          type: Actions.DRONE_HIT_PLAYER,
          playerId: event.playerId
        };
        this.store.dispatch(action);
      }
    });

    this.addEventListener({
      type: Events.NETWORK_PLAYER_REMOVED,
      callback: (event: Events.NetworkPlayerRemovedEvent) => {
        if (playerId === event.playerId) {
          const player = this.store
            .getState()
            .players.filter(p => p.id === event.playerId)[0];
          this.stop(gameLoop, this.__("You left the game!"), {
            prefilledValue: player.name
          });
        }
        let action: Actions.RemovePlayerAction = {
          type: Actions.REMOVE_PLAYER,
          playerId: event.playerId
        };
        this.store.dispatch(action);
      }
    });

    this.addEventListener({
      type: Events.NETWORK_ACCUMULATED_PAINT_UPDATED,
      callback: (event: Events.NetworkAccumulatedPaintUpdated) => {
        const action: Actions.SetPlayerAccumulatedPaint = {
          type: Actions.SET_PLAYER_ACCUMULATED_PAINT,
          playerId: playerId,
          accumulatedPaint: event.amount
        };
        this.store.dispatch(action);
      }
    });

    this.addEventListener({
      type: Events.NETWORK_USER_ID_RECEIVED,
      callback: (event: Events.NetworkUserIdReceived) => {
        if (sessionStorage) sessionStorage.setItem("userId", event.userId);
        drift.identify(event.userId, flattenObject({}));
        OneSignal.push(["sendTags", { userId: event.userId }]);
        if (localStorage.getItem("cornerInstructions") === "true")
          fetch("/api/corner-instructions", {
            headers: { "Content-Type": "application/json" },
            method: "POST",
            body: JSON.stringify({ userId: event.userId })
          });
        AuthManager.checkLoginStatus().then(({ token }) => {
          fetch(`/api/checkin?userId=${event.userId}`, {
            method: "post",
            headers: {
              Authorization: token && `Bearer ${token}`,
              "Content-Type": "application/json"
            }
          });
        });
      }
    });

    this.addEventListener({
      type: Events.NETWORK_COLLECTIBLES_STORED,
      callback: (event: Events.NetworkCollectiblesStored) => {
        if (event.playerId === playerId) {
          const itemBar = document.getElementById("uiRendererItemBar");
          const items = Array.from(
            itemBar.querySelectorAll(".collectible-icon")
          ).forEach(element => {
            const collectibleId = parseInt(
              element.getAttribute("data-collectible-id"),
              10
            );
            if (event.collectibles.filter(c => c === collectibleId).length) {
              element.classList.add("rollOut");
              setTimeout(() => element.remove(), 1000);
            } else {
              element.classList.add("hinge");
              setTimeout(() => element.remove(), 2000);
            }
          });
        }
        // For now, we'll assume the player lost all collectibles
        const player = this.store
          .getState()
          .players.filter(p => p.id === event.playerId)[0];
        if (player) {
          const action: Actions.RegisterCollectiblesStored = {
            type: Actions.REGISTER_COLLECTIBLES_STORED,
            collectibles: player.collectibles,
            playerId: event.playerId
          };
          this.store.dispatch(action);
        }
      }
    });

    // Remove the player if he changes tabs
    this.disconnectEvent = () => {
      if (document.hidden) {
        gameLoop.stop();
        const e: Events.NotifyPlayerLeftPage = {
          type: Events.NOTIFY_PLAYER_LEFT_PAGE,
          playerId
        };
        this.gameNetwork.fire(e);
      }
    };
    document.addEventListener("visibilitychange", this.disconnectEvent);
  }

  showMenu() {
    drift.on("ready", function(api) {
      api.widget.show();
      if (!window.sessionStorage.getItem("welcomeMessageShown")) {
        api.showWelcomeMessage();
        window.sessionStorage.setItem("welcomeMessageShown", "true");
      }
    });
    const inventoryFormContainer = document.getElementById("inventoryForm");
    menuStore.dispatch({ type: "LOAD_USER_REQUEST" });
    render(
      h(Menu, {
        onRequestRespawn: settings => {
          document.getElementById("inventoryForm").style.display = "none";
          document.removeEventListener(
            "visibilitychange",
            this.disconnectEvent
          );
          this.onDefeat && this.onDefeat(settings.name, settings.team);
        }
      }),
      inventoryFormContainer,
      inventoryFormContainer.lastElementChild
    );
    inventoryFormContainer.style.display = "flex";

    const teamSelect = createCustomSelect(
      GameConfig.teams.map((t, idx) => ({
        innerHTML: `<div class="row align-items-center"><div class="team-select-circle${
          idx === 0 ? "-rainbow" : ""
        }" style="background-color: ${t.color}"></div>${
          idx === 0 ? "Random" : t.name
        }</div>`,
        value: String(idx)
      }))
    );
    teamSelect.id = "team-select";
  }

  stop(
    gameLoop: GameLoop,
    message: string,
    options: { prefilledValue: string; notHandleDeath?: boolean }
  ) {
    options = { prefilledValue: "", notHandleDeath: false, ...options };
    if (this.gameInput) this.gameInput.stop();
    if (this.gameNetwork) this.gameNetwork.stop();
    if (gameLoop) gameLoop.stop();
    const itemBar = document.getElementById("uiRendererItemBar");
    while (itemBar.firstChild) itemBar.removeChild(itemBar.firstChild);

    const handleDeath = () => this.showMenu();
    if (!options.notHandleDeath) handleDeath();
  }

  getSource(sourceType, id) {
    switch (sourceType) {
      case SourceType.DRONE:
        return this.store.getState().drones.filter(d => d.id === id)[0];
      case SourceType.PLAYER:
        return this.store.getState().players.filter(p => p.id === id)[0];
      default:
        return null;
    }
  }

  getProjectile(id): SerializableProjectile {
    let projectile = this.store.getState().bullets.filter(b => b.id === id)[0];
    if (!projectile)
      projectile = this.store.getState().explosions.filter(p => p.id === id)[0];
    return projectile;
  }
}
