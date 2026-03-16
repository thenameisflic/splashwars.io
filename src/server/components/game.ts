import { GameComponent, createStore, Differ } from "../../gamux";
import { GameConfig } from "../../../game-config";
import { Skill } from "../../../config/skill-trees";
import reducer from "../../shared/reducers";
import * as extend from "extend";
import * as Actions from "../../shared/actions";
import {
  PlayerStatusFlag,
  DroneStatusFlag,
  Team,
  FireType,
  SourceType,
  ShipType,
  UiNotificationComponent,
  UiNotificationStatus,
  ArenaStatus
} from "../../shared/enums";
import { DroneStatusMask, PlayerStatusMask } from "../../shared/masks";
import {
  PlaySection,
  User,
  Player,
  Cell,
  SerializablePlayer,
  SerializableProjectile,
  SerializableCollectible,
  Explosion,
  Drone,
  SerializableDrone,
  RankingItem,
  ServerGameState,
  IdentifiableUser
} from "../../shared/entities";
import {
  GameLoop,
  ScoreCalculator,
  TileUtils,
  pickRandom,
  range,
  clamp,
  flatten
} from "../../shared/utils";
import { GameNetwork } from "./";
import { Uint8IdStore, Uint16IdStore, GameStores, UserStore } from "../stores";
import * as Events from "../server-events";
import * as Watchers from "../../shared/watchers";
import * as Managers from "./managers";
import { getMissingIngredients } from "../utils";
import * as pinoLogger from "pino";
const pino = pinoLogger();
import { Server } from "http";
import * as jwt from "jsonwebtoken";
import * as async from "async";
import { Store } from "redux";

const PLAYERS_TO_HALT = 1;
const DIFF_TICK = 0.5;
const PAINTED_AMOUNT_UPDATE_COOLDOWN = 1;

interface RemovableSerializableCollectible extends SerializableCollectible {
  removed: boolean;
}

export class Game extends GameComponent {
  store: Store<ServerGameState>;
  gameNetwork: GameNetwork;
  teamManager: Managers.TeamManager;
  bulletManager: Managers.BulletManager;
  hitManager: Managers.HitManager;
  medalManager: Managers.MedalManager;
  droneDiffer: Differ<SerializableDrone>;
  playerDiffer: Differ<SerializablePlayer>;
  rankingUpdateCooldown: number = 0;
  paintedAmountUpdateCooldown: number = 0;
  itemSpawnerCooldown: number = 0;
  activateArenaCooldown: number = 0;
  obtainedCollectibles: { [id: number]: RemovableSerializableCollectible } = {};
  collectibleIdStore: Uint8IdStore;
  itemSpawner: ItemSpawner;

  constructor(server: Server, public gameDbs: GameStores) {
    super();
    this.store = createStore<ServerGameState>(reducer);
    this.gameNetwork = new GameNetwork(server, new Uint16IdStore());
    this.medalManager = new Managers.MedalManager(
      this.gameNetwork,
      gameDbs.users,
      gameDbs.uiNotifications
    );
    this.teamManager = new Managers.TeamManager(GameConfig.teams);
    this.bulletManager = new Managers.BulletManager(
      this.store,
      this.gameNetwork
    );
    this.collectibleIdStore = new Uint8IdStore();
    this.itemSpawner = new ItemSpawner(this.collectibleIdStore);
    this.hitManager = new Managers.HitManager(
      this.store,
      this.gameNetwork,
      this.teamManager,
      this.medalManager,
      this.onPlayerRemoval.bind(this),
      gameDbs.users
    );
    this.droneDiffer = new Differ<SerializableDrone>(
      this.store.getState().drones,
      (a, b) => Math.floor(a.rotation) !== Math.floor(b.rotation),
      DIFF_TICK
    );

    this.playerDiffer = new Differ<SerializablePlayer>(
      this.store.getState().players,
      (previous, current) => {
        if (!previous) return false;

        if (
          !!(previous.statusMask.mask & PlayerStatusFlag.INVULNERABLE) !==
          !!(current.statusMask.mask & PlayerStatusFlag.INVULNERABLE)
        )
          return true;
        if (
          !!(previous.statusMask.mask & PlayerStatusFlag.SHIELDED) !==
          !!(current.statusMask.mask & PlayerStatusFlag.SHIELDED)
        )
          return true;
        if (
          !!(previous.statusMask.mask & PlayerStatusFlag.INVISIBLE) !==
          !!(current.statusMask.mask & PlayerStatusFlag.INVISIBLE)
        )
          return true;
        if (
          !!(previous.statusMask.mask & PlayerStatusFlag.NEXT_TURBO_SPED_UP) !==
          !!(current.statusMask.mask & PlayerStatusFlag.NEXT_TURBO_SPED_UP)
        )
          return true;
        if (previous.fireType !== current.fireType) return true;
        return false;
      },
      DIFF_TICK
    );

    this.addChild(this.gameNetwork, [
      {
        type: Events.PLAYER_CONNECTED,
        callback: async (event: Events.PlayerConnectedEvent) => {
          // Retrieve the ship, if any
          const ship = await this.gameDbs.ships.findOne({
            _id: event.connectionData.shipId
          });
          // Retrieve the session, if any
          let session = await this.gameDbs.sessions.findOne({
            _id: event.connectionData.sessionId
          });
          if (!session) {
            session = await this.gameDbs.sessions.insert({
              createdAt: new Date()
            });
          }

          const userId = event.connectionData.userId;

          let user = await this.gameDbs.users.findOne({ _id: userId });
          const titleId =
            event.connectionData.titleId ||
            (user && user.level
              ? GameConfig.userEvolution[user.level].titleId
              : 1);
          user = await new Promise<IdentifiableUser>((resolve, reject) => {
            const settings = {
              shipId: event.connectionData.shipId,
              weaponId: event.connectionData.weaponId,
              name: event.connectionData.name.trim(),
              titleId
            };
            const userAuth = user && user.auth;
            if (userId && user && userAuth && event.token) {
              jwt.verify(
                event.token,
                process.env.AUTH_SECRET,
                (err, payload) => {
                  if (err) return reject(err);
                  if (payload._id === userId) {
                    return this.gameDbs.users
                      .updateOne(
                        { _id: event.connectionData.userId },
                        {
                          $set: {
                            settings
                          }
                        }
                      )
                      .then(resolve)
                      .catch(reject);
                  } else
                    return reject(
                      new Error("The token doesn't match the userId.")
                    );
                }
              );
            } else if (userId && user && !userAuth) {
              return this.gameDbs.users
                .updateOne(
                  { _id: event.connectionData.userId },
                  {
                    $set: {
                      settings
                    }
                  }
                )
                .then(resolve)
                .catch(reject);
            } else {
              return this.gameDbs.users
                .insert({
                  level: 0,
                  experience: 0,
                  createdAt: new Date(),
                  updatedAt: new Date(),
                  settings
                })
                .then(resolve)
                .catch(reject);
            }
          });

          const playSection = await this.gameDbs.playSections.insert({
            startedAt: new Date(),
            shipId: event.connectionData.shipId,
            weaponId: event.connectionData.weaponId,
            sessionId: session._id,
            duration: 0,
            kills: 0,
            score: 0,
            paintPercentage: 0,
            userId: user._id
          });

          // Run experiments with this player
          let userExperiments = user.experiments || [];
          const latestExperimentCheckAt =
            user.latestExperimentCheckAt || new Date(0);
          const availableExperiments = await this.gameDbs.experiments.findAll({
            createdAt: { $gte: latestExperimentCheckAt },
            deletedAt: { $eq: null }
          });
          for (let i = 0; i < availableExperiments.length; i++) {
            const experiment = availableExperiments[i];
            const coinFlip = Math.random() < 0.5;
            if (coinFlip) {
              userExperiments = [...userExperiments, experiment.name];
            }
          }

          user = await this.gameDbs.users.updateOne(
            { _id: user._id },
            {
              $set: {
                latestExperimentCheckAt: new Date(),
                experiments: userExperiments
              }
            }
          );

          const setSessionIdEvt: Events.SetSessionId = {
            type: Events.SET_SESSION_ID,
            playerId: event.playerId,
            sessionId: session._id
          };
          this.gameNetwork.fire(setSessionIdEvt);

          const room =
            GameConfig.rooms.find(
              r =>
                r.name === event.connectionData.roomName.trim() && !r.disabled
            ) || GameConfig.rooms[0];
          const roomName = room.name;

          const setRoomEvt: Events.SetRoom = {
            type: Events.SET_ROOM,
            playerId: event.playerId,
            room
          };
          this.gameNetwork.fire(setRoomEvt);

          if (session) {
            session = await this.gameDbs.sessions.updateOne(
              { _id: session._id },
              {
                $set: {
                  userId: user._id,
                  signedUp: user.auth && user.auth.username
                }
              }
            );
          }

          const setIdEvt: Events.SetUserId = {
            type: Events.SET_USER_ID,
            userId: user._id,
            playerId: event.playerId
          };
          this.gameNetwork.fire(setIdEvt);
          const shipEnabledSkills = ((ship && ship.enabledSkills) || []).filter(
            s => s
          );

          pino.info(
            "tanksplash-game",
            event.connectionData.name,
            "connected with",
            event.connectionData
          );
          const shipType = ship
            ? GameConfig.ships.find(
                s => s.crafting.craftableId === ship.craftableId
              ).id
            : GameConfig.tank.defaultShipType;
          const spawnPoint = { ...pickRandom(GameConfig.tank.spawnPoints) };
          const action: Actions.AddPlayerAction = {
            type: Actions.ADD_PLAYER,
            player: {
              id: event.playerId,
              health: GameConfig.tank.initialHealth,
              position: spawnPoint,
              rotation: spawnPoint.angle,
              statusMask: new PlayerStatusMask(PlayerStatusFlag.INVULNERABLE),
              team:
                event.connectionData.team === Team.NONE
                  ? this.teamManager.getUnusedTeam(
                      this.store.getState().players
                    )
                  : event.connectionData.team % GameConfig.teams.length,
              name:
                event.connectionData.name &&
                event.connectionData.name.slice(0, 10),
              fireCooldown: 0,
              slowdownCooldown: 0,
              invulnerabilityCooldown: GameConfig.tank.invulnerableTime,
              rushCooldown: 0,
              fireType:
                GameConfig.weapons[event.connectionData.weaponId].fireType,
              shipType,
              kills: 0,
              experience: 0,
              accumulatedPaint: 0,
              duration: 0,
              totalPaint: 0,
              playSectionId: playSection._id,
              userId: user._id,
              accumulatedPaintCooldown: 0,
              titleId,
              shouldStoreCollectibles: false,
              collectibles: [],
              remainingTurbo: GameConfig.tank.initialTurbo,
              shipLevel: 0,
              skills: shipEnabledSkills.map(skill =>
                GameConfig.skills.find(s => String(s.id) === String(skill))
              ),
              roomName
            }
          };
          this.store.dispatch(action);

          const {
            players,
            cells,
            drones,
            collectibles,
            arena
          } = this.store.getState();
          const evt: Events.NotifyPlayerCreatedEvent = {
            type: Events.NOTIFY_PLAYER_CREATED,
            player: action.player,
            existingPlayers: players,
            paintedCells: cells.filter(c => c.team !== Team.NONE),
            drones,
            collectibles,
            arena: arena.find(a => a.roomName === roomName)
          };
          this.gameNetwork.fire(evt);
        }
      },
      {
        type: Events.PLAYER_DISCONNECTED,
        callback: (event: Events.PlayerDisconnectedEvent) => {
          const p = this.getPlayerById(event.playerId);
          if (!p) return; // we don't need to destroy a dead player

          pino.info("tanksplash-game", p.name, "disconnected");
          this.onPlayerRemoval(p);

          const action: Actions.RemovePlayerAction = {
            type: Actions.REMOVE_PLAYER,
            playerId: event.playerId
          };
          this.store.dispatch(action);

          const evt: Events.NotifyPlayerRemovedEvent = {
            type: Events.NOTIFY_PLAYER_REMOVED,
            player: p
          };
          this.gameNetwork.fire(evt);
        }
      },
      {
        type: Events.PLAYER_PRESSED_KEY,
        callback: (event: Events.PlayerPressedKey) => {
          let player: SerializablePlayer = this.getPlayerById(event.playerId);
          if (player) {
            if (event.keyCode === 32) {
              if (player.fireCooldown > 0) return;
              this.bulletManager.instantiate(player);
            } else {
              // movement
              const flag = this.getFlag(event.keyCode);
              let action: Actions.SetPlayerFlagAction = {
                type: Actions.SET_PLAYER_FLAG,
                playerId: event.playerId,
                flag
              };
              this.store.dispatch(action);

              player = this.getPlayerById(event.playerId);

              let evt: Events.NotifyPlayerUpdatedEvent = {
                type: Events.NOTIFY_PLAYER_UPDATED,
                player
              };
              this.gameNetwork.fire(evt);
            }
          }
        }
      },
      {
        type: Events.PLAYER_RELEASED_KEY,
        callback: (event: Events.PlayerReleasedKey) => {
          let player: SerializablePlayer = this.getPlayerById(event.playerId);
          if (player) {
            const flag = this.getFlag(event.keyCode);
            const action: Actions.UnsetPlayerFlagAction = {
              type: Actions.UNSET_PLAYER_FLAG,
              playerId: event.playerId,
              flag
            };
            this.store.dispatch(action);

            player = this.getPlayerById(event.playerId);

            let evt: Events.NotifyPlayerUpdatedEvent = {
              type: Events.NOTIFY_PLAYER_UPDATED,
              player
            };
            this.gameNetwork.fire(evt);
          }
        }
      },
      {
        type: Events.RECEIVED_CHAT_MESSAGE,
        callback: (event: Events.ReceivedChatMessageEvent) => {
          const action: Actions.AddChatMessageAction = {
            type: Actions.ADD_CHAT_MESSAGE,
            message: event.message
          };
          this.store.dispatch(action);
          const player = this.getPlayerById(event.message.playerId);
          if (player) {
            pino.info(`tanksplash-chat`, player.name, event.message.content);

            const evt: Events.NotifyChatMessageCreatedEvent = {
              type: Events.NOTIFY_CHAT_MESSAGE_CREATED,
              message: event.message,
              roomName: player.roomName
            };
            this.gameNetwork.fire(evt);
          }
        }
      }
    ]);

    this.addEventListener({
      type: Events.ADD_MEDAL,
      callback: (evt: Events.AddMedal) => {
        this.medalManager.addMedal(evt.userId, evt.medalId);
      }
    });

    const gameLoop = new GameLoop();
    gameLoop.setUpdate(async deltaTime => {
      let action: Actions.WorldStepAction = {
        type: Actions.WORLD_STEP,
        deltaTime,
        players: this.store.getState().players,
        drones: this.store.getState().drones,
        isInterval: false
      };

      this.store.dispatch(action);

      // update arena
      if (
        this.store.getState().arena.find(a => a.roomName === "arena").status ===
        ArenaStatus.DEACTIVATED
      ) {
        if (this.activateArenaCooldown <= 0) {
          if (
            this.store.getState().players.length >=
            GameConfig.arena.minimumPlayers
          ) {
            const arena = await this.gameDbs.arenas.insert({
              createdAt: new Date(),
              status: ArenaStatus.DEACTIVATED,
              roomName: "arena"
            });
            const resetCellsAction: Actions.UpdateAllCellsAction = {
              type: Actions.UPDATE_ALL_CELLS,
              team: Team.NONE
            };
            this.store.dispatch(resetCellsAction);
            const activateArenaAction: Actions.SetArenaStatusAction = {
              type: Actions.SET_ARENA_STATUS,
              status: ArenaStatus.ACTIVATED,
              roomName: "arena"
            };
            this.store.dispatch(activateArenaAction);
            const setArenaIdAction: Actions.SetArenaIdAction = {
              type: Actions.SET_ARENA_ID,
              id: arena._id,
              roomName: "arena"
            };
            this.store.dispatch(setArenaIdAction);

            const activateEvt: Events.SetArenaStatus = {
              type: Events.SET_ARENA_STATUS,
              status: ArenaStatus.ACTIVATED,
              roomName: "arena"
            };
            this.gameNetwork.fire(activateEvt);
          }
        } else {
          this.activateArenaCooldown -= deltaTime / 1000;
        }
      }

      this.droneDiffer
        .diff(this.store.getState().drones, deltaTime)
        .then(drones => {
          async.each(drones, drone => {
            const e: Events.NotifyDroneUpdatedEvent = {
              type: Events.NOTIFY_DRONE_UPDATED,
              drone
            };
            this.gameNetwork.fire(e);
          });
        });

      this.playerDiffer
        .diff(this.store.getState().players, deltaTime)
        .then(players => {
          async.each(players, player => {
            const e: Events.NotifyPlayerUpdatedEvent = {
              type: Events.NOTIFY_PLAYER_UPDATED,
              player
            };
            this.gameNetwork.fire(e);
          });
        });

      // Remove turbo for players without any more turbo
      async.each(
        this.store
          .getState()
          .players.filter(
            (p: SerializablePlayer) =>
              p.remainingTurbo <= 0 &&
              p.statusMask.has(PlayerStatusFlag.SPED_UP)
          ),
        (p: SerializablePlayer) => {
          p.statusMask = p.statusMask.unset(PlayerStatusFlag.SPED_UP);
          const evt: Events.NotifyPlayerUpdatedEvent = {
            type: Events.NOTIFY_PLAYER_UPDATED,
            player: p
          };
          this.gameNetwork.fire(evt);
          const action: Actions.UpdatePlayerAction = {
            type: Actions.UPDATE_PLAYER,
            player: p
          };
          this.store.dispatch(action);
        }
      );

      // Notify players about obtained collectibles
      async.each(
        this.store
          .getState()
          .collectibles.filter((c: SerializableCollectible) => c.collidingWith),
        (collectible: SerializableCollectible) => {
          const evt: Events.NotifyCollectibleObtained = {
            type: Events.NOTIFY_COLLECTIBLE_OBTAINED,
            obtainerId: collectible.collidingWith,
            collectible
          };
          this.gameNetwork.fire(evt);
          const action: Actions.ObtainCollectible = {
            type: Actions.OBTAIN_COLLECTIBLE,
            collectibleId: collectible.id,
            obtainerId: collectible.collidingWith,
            itemId: collectible.itemId
          };
          this.store.dispatch(action);
          this.obtainedCollectibles[collectible.id] = {
            ...collectible,
            removed: false
          };
        }
      );

      // Store collectibles for players
      this.store
        .getState()
        .players.filter((p: SerializablePlayer) => p.shouldStoreCollectibles)
        .forEach((player: SerializablePlayer) => {
          const playerCollectibles = (player.collectibles || []).filter(
            c => !this.obtainedCollectibles[c].removed
          );
          const action: Actions.RegisterCollectiblesStored = {
            type: Actions.REGISTER_COLLECTIBLES_STORED,
            playerId: player.id,
            collectibles: playerCollectibles
          };  
          this.store.dispatch(action);
          this.gameDbs.users
            .findOne({ _id: player.userId })
            .then(user => {
              const userCollectibles = user.collectibles || [];
              const remainingSpace =
                GameConfig.inventory.availableSlots - userCollectibles.length;
              const storedCollectibles = playerCollectibles.slice(
                0,
                remainingSpace
              );
              const discardedCollectibles = playerCollectibles.slice(
                remainingSpace,
                playerCollectibles.length
              );

              const evt: Events.NotifyCollectiblesStored = {
                type: Events.NOTIFY_COLLECTIBLES_STORED,
                playerId: player.id,
                collectibles: storedCollectibles,
                roomName: player.roomName
              };
              this.gameNetwork.fire(evt);

              storedCollectibles.forEach(c => {
                this.gameDbs.users.updateOne(
                  {
                    _id: player.userId
                  },
                  {
                    $push: {
                      collectibles: this.obtainedCollectibles[c].itemId
                    }
                  }
                );
              });

              // We need to add this flag since sometimes
              // this method might be called multiple times and end up saving the collectibles twice!
              playerCollectibles.forEach(
                c => (this.obtainedCollectibles[c].removed = true)
              );

              // Check which items the player could build
              const craftables = GameConfig.ships.filter(
                c => c.crafting.available
              );
              const oldAvailableCraftables = craftables
                .map(craftable => {
                  return {
                    craftable,
                    missing: getMissingIngredients(
                      craftable.crafting.items,
                      userCollectibles.map(n => String(n))
                    )
                  };
                })
                .filter(i => i.missing.length === 0)
                .map(i => i.craftable);
              const newAvailableCraftables = craftables
                .map(craftable => {
                  return {
                    craftable,
                    missing: getMissingIngredients(
                      craftable.crafting.items,
                      userCollectibles
                        .concat(
                          storedCollectibles.map(
                            s => this.obtainedCollectibles[s].itemId
                          )
                        )
                        .map(n => String(n))
                    )
                  };
                })
                .filter(i => i.missing.length === 0)
                .map(i => i.craftable);
              const diff = newAvailableCraftables.filter(
                c => oldAvailableCraftables.indexOf(c) === -1
              );
              async.each(diff, (item: any) => {
                const expectedComponent = `${UiNotificationComponent.FACTORY}/${
                  item.crafting.craftableId
                }`;
                this.gameDbs.uiNotifications
                  .findAll({
                    userId: user._id,
                    component: expectedComponent
                  })
                  .then(docs => {
                    if (docs.length === 0) {
                      this.gameDbs.uiNotifications.insert({
                        userId: user._id,
                        component: expectedComponent,
                        status: UiNotificationStatus.UNREAD,
                        title: "You can now build a new item!"
                      });
                    }
                  });
              });
            })
            .catch(err => pino.error(err));
        });

      // Update ranking
      if (this.rankingUpdateCooldown <= 0) {
        GameConfig.rooms.forEach(room => {
          const totals = {};
          const players = this.store
            .getState()
            .players.filter(p => p.roomName === room.name);
          const cells = this.store
            .getState()
            .cells.filter(c => c.roomName === room.name);
          const totalCells =
            room.name === "classic"
              ? cells.length
              : GameConfig.arena.totalCells;

          players.forEach(p => (totals[p.team] = 0));
          cells.forEach((c: Cell) => {
            if (c.team in totals && c.team !== Team.NONE) {
              if (
                room.name === "classic" ||
                (room.name === "arena" && TileUtils.isInArena(c.id))
              )
                totals[c.team]++;
            }
          });

          const items: RankingItem[] = Object.keys(totals)
            .map(team => {
              return {
                percentage: Number(
                  clamp(totals[team] / totalCells * 100, 0, 100).toFixed(2)
                ),
                kills: players
                  .filter(p => p.team === parseInt(team))
                  .reduce((v, p) => v + p.kills, 0),
                team: parseInt(team),
                players: players.filter(p => p.team === parseInt(team))
              };
            })
            .sort((a, b) => a.percentage - b.percentage)
            .reverse();

          const arena = this.store
            .getState()
            .arena.find(a => a.roomName === room.name);
          if (
            room.name === "arena" &&
            items &&
            items.length > 0 &&
            items[0].percentage >= 100 &&
            arena &&
            arena.status === ArenaStatus.ACTIVATED
          ) {
            const deactivateAction: Actions.SetArenaStatusAction = {
              type: Actions.SET_ARENA_STATUS,
              status: ArenaStatus.DEACTIVATED,
              roomName: room.name
            };
            this.store.dispatch(deactivateAction);

            const deactivateEvt: Events.SetArenaStatus = {
              type: Events.SET_ARENA_STATUS,
              status: ArenaStatus.DEACTIVATED,
              roomName: room.name
            };
            this.gameNetwork.fire(deactivateEvt);

            const notifyWinnerEvt: Events.SetArenaWinnerTeam = {
              type: Events.SET_ARENA_WINNER_TEAM,
              team: items[0].team,
              roomName: room.name
            };
            this.gameNetwork.fire(notifyWinnerEvt);

            const winners = this.store
              .getState()
              .players.filter(p => p.team === items[0].team);
            this.gameDbs.arenas.updateOne(
              {
                _id: this.store
                  .getState()
                  .arena.find(a => a.roomName === room.name)._id
              },
              {
                $set: {
                  winners: winners.map(w => w.userId)
                }
              }
            );

            this.activateArenaCooldown =
              GameConfig.arena.activationCooldownSeconds;
          }

          const e: Events.NotifyRankingUpdated = {
            type: Events.NOTIFY_RANKING_UPDATED,
            ranking: items
          };

          this.gameNetwork.fire(e);
          this.rankingUpdateCooldown = DIFF_TICK;

          items.filter(item => item.percentage > 40).forEach(item => {
            item.players.forEach(player => {
              this.medalManager.addMedal(player.userId, 7);
              if (item.percentage > 50 && player.kills === 0)
                this.medalManager.addMedal(player.userId, 8);
              if (item.percentage > 60)
                this.medalManager.addMedal(player.userId, 9);
            });
          });
        });
      }
      this.rankingUpdateCooldown -= deltaTime / 1000;

      // Update painted amount
      if (this.paintedAmountUpdateCooldown <= 0) {
        async.each(<SerializablePlayer[]>this.store.getState().players, p => {
          const evt: Events.NotifyPaintedAmountUpdated = {
            type: Events.NOTIFY_PAINTED_AMOUNT_UPDATED,
            amount: p.accumulatedPaint,
            player: p
          };
          this.gameNetwork.fire(evt);
        });
        this.paintedAmountUpdateCooldown = PAINTED_AMOUNT_UPDATE_COOLDOWN;
      }
      this.paintedAmountUpdateCooldown -= deltaTime / 1000;

      // Update item spawner cooldown
      if (this.itemSpawnerCooldown <= 0) {
        const storeCollectibles = this.store.getState().collectibles || [];
        for (let key in this.obtainedCollectibles) {
          if (this.obtainedCollectibles[key].removed)
            delete this.obtainedCollectibles[key];
        }
        const obtainedCollectiblesKeys =
          Object.keys(this.obtainedCollectibles) || [];
        const itemsOnMap =
          storeCollectibles.length + obtainedCollectiblesKeys.length;

        const collectibles = flatten(
          GameConfig.rooms.filter(r => !r.disabled).map(r =>
            this.itemSpawner.quantumPassed(itemsOnMap, r.name)
          )
        );

        const actions = <Actions.AddCollectible[]>collectibles.map(c => {
          const action: Actions.AddCollectible = {
            type: Actions.ADD_COLLECTIBLE,
            collectible: c
          };
          return action;
        });
        const evts = actions.map(a => {
          const evt: Events.NotifyCollectibleCreated = {
            type: Events.NOTIFY_COLLECTIBLE_CREATED,
            collectible: a.collectible
          };
          return evt;
        });
        actions.forEach(a => this.store.dispatch(a));
        evts.forEach(evt => this.gameNetwork.fire(evt));
        this.itemSpawnerCooldown = GameConfig.collectible.spawnQuantumSeconds;
      }
      this.itemSpawnerCooldown -= deltaTime / 1000;

      // Make drones fire
      async.each(<SerializableDrone[]>this.store.getState().drones, d => {
        if (d.fireCooldown <= 0 && d.team !== Team.NONE) {
          const rotation = Math.random() * 360;
          const dx = Math.cos(rotation * Math.PI / 180);
          const dy = Math.sin(rotation * Math.PI / 180);
          const cx = d.position.x + GameConfig.drone.width / 2;
          const cy = d.position.y + GameConfig.drone.height / 2;
          if (d.statusMask.has(DroneStatusFlag.EXPLOSIVE)) {
            const weapon =
              GameConfig.weapons[
                GameConfig.fireTypes[FireType.REGULAR_BOMB].weaponId
              ];
            const a: Actions.AddExplosionAction = {
              type: Actions.ADD_EXPLOSION,
              explosion: {
                id: this.bulletManager.bulletIdStore.getNumberId(),
                sourceId: d.id,
                sourceType: SourceType.DRONE,
                team: d.team,
                position: {
                  x: cx + dx * weapon.range,
                  y: cy + dy * weapon.range
                },
                origin: {
                  x: cx,
                  y: cy
                },
                rotation: 0,
                time: 0,
                fireType: weapon.fireType,
                sineDirection: 1,
                roomName: d.roomName
              }
            };
            this.store.dispatch(a);
            const evt: Events.NotifyExplosionCreatedEvent = {
              type: Events.NOTIFY_EXPLOSION_CREATED,
              explosion: a.explosion
            };
            this.gameNetwork.fire(evt);
          } else if (d.statusMask.has(DroneStatusFlag.SHOOTER)) {
            const weapon =
              GameConfig.weapons[
                GameConfig.fireTypes[FireType.REGULAR].weaponId
              ];
            const a: Actions.AddBulletAction = {
              type: Actions.ADD_BULLET,
              bullet: {
                id: this.bulletManager.bulletIdStore.getNumberId(),
                sourceId: d.id,
                sourceType: SourceType.DRONE,
                team: d.team,
                position: {
                  x: cx,
                  y: cy
                },
                origin: {
                  x: cx,
                  y: cy
                },
                rotation: rotation,
                fireType: weapon.fireType,
                time: 0,
                sineDirection: 1,
                roomName: d.roomName
              }
            };
            this.store.dispatch(a);
            const evt: Events.NotifyBulletCreatedEvent = {
              type: Events.NOTIFY_BULLET_CREATED,
              bullet: a.bullet
            };
            this.gameNetwork.fire(evt);
          }
        }
      });

      // Run watchers
      async.each(this.store.getState().players, p =>
        Watchers.playerWatch(this.store, p)
      );
      async.each(this.store.getState().drones, d =>
        Watchers.droneWatch(this.store, d)
      );
      async.each(this.store.getState().explosions, e =>
        Watchers.explosionWatch(this.store, e)
      );

      // compute manager
      this.hitManager.compute();
    });
    gameLoop.start(30);
  }

  getPlayerById(id: number): SerializablePlayer {
    return this.store.getState().players.find(p => p.id === id);
  }

  getFlag(keyCode: number): PlayerStatusFlag {
    switch (keyCode) {
      case 37:
        return PlayerStatusFlag.ROTATING_RIGHT;
      case 38:
        return PlayerStatusFlag.SPED_UP;
      case 39:
        return PlayerStatusFlag.ROTATING_LEFT;
      case 40:
        return PlayerStatusFlag.SLOWED_DOWN;
      default:
        return PlayerStatusFlag.NONE;
    }
  }

  onPlayerRemoval(player: SerializablePlayer) {
    // Restore all collectibles he lost
    const addCollectible = (x, y, id) => {
      const action: Actions.AddCollectible = {
        type: Actions.ADD_COLLECTIBLE,
        collectible: {
          id: this.collectibleIdStore.getNumberId(),
          itemId: id,
          position: {
            x,
            y
          },
          roomName: player.roomName,
          collidingWith: 0
        }
      };
      this.store.dispatch(action);
      const evt: Events.NotifyCollectibleCreated = {
        type: Events.NOTIFY_COLLECTIBLE_CREATED,
        collectible: action.collectible
      };
      this.gameNetwork.fire(evt);
    };

    if (player.health - GameConfig.tank.damage <= 0) {
      addCollectible(
        player.position.x,
        player.position.y,
        GameConfig.tank.healthPackId
      );
    }
    const paintPercentage =
      this.store.getState().cells.filter(c => c.team === player.team).length /
      this.store.getState().cells.length *
      100;

    this.gameDbs.playSections
      .updateOne(
        { _id: player.playSectionId },
        {
          $set: {
            name: player.name,
            kills: player.kills,
            totalPaint: player.totalPaint,
            paintPercentage,
            finishedAt: new Date(),
            duration: player.duration,
            userId: player.userId
          }
        },
        {
          returnUpdatedDocs: true
        }
      )
      .then((playSection: PlaySection) => {
        this.gameDbs.users
          .findOne({ _id: player.userId })
          .then(user => {
            const best = {
              kills: playSection.kills,
              paintPercentage: playSection.paintPercentage,
              duration: playSection.duration,
              score: ScoreCalculator.getNumericScore(
                playSection.duration,
                playSection.kills,
                playSection.paintPercentage
              )
            };
            if (user) {
              try {
                if (!user.experience) user.experience = 0;
                if (!user.level) user.level = 0;

                let evolution = GameConfig.userEvolution[user.level];
                if (evolution.experience !== -1) {
                  // If the user is not maxed yet
                  const playSectionExp = ScoreCalculator.getUserExp(
                    playSection.duration,
                    playSection.kills,
                    playSection.paintPercentage
                  );
                  let evolved = false;
                  while (
                    user.experience + playSectionExp >= evolution.experience &&
                    evolution.experience !== -1
                  ) {
                    const leftover =
                      user.experience + playSectionExp - evolution.experience;
                    user.experience = leftover;
                    user.level++;
                    evolved = true;
                    evolution = GameConfig.userEvolution[user.level];
                  }
                  if (!evolved) user.experience += playSectionExp;
                }

                if (user.level >= 4)
                  this.fire(<Events.AddMedal>{
                    type: Events.ADD_MEDAL,
                    userId: user._id,
                    medalId: 4
                  });
                if (user.level >= 9)
                  this.fire(<Events.AddMedal>{
                    type: Events.ADD_MEDAL,
                    userId: user._id,
                    medalId: 5
                  });

                this.gameDbs.users.updateOne(
                  { _id: player.userId },
                  {
                    $set: {
                      experience: user.experience,
                      level: user.level
                    }
                  }
                );
              } catch (err) {
                pino.error(err);
              }
            }
          })
          .catch(err => pino.error(err));
      })
      .catch(err => pino.error(err));
  }

  dispatchNetworkEvent(evt) {
    this.gameNetwork.fire(evt);
  }
}

function max(a: number, b: number): number {
  if (!a) return b;
  if (!b) return a;
  return a > b ? a : b;
}

class ItemSpawner {
  constructor(private idStore: Uint8IdStore) {}

  getRandomCollectiblePosition() {
    let x =
      Math.random() * GameConfig.level.width - GameConfig.collectible.width * 2;
    let y =
      Math.random() * GameConfig.level.height -
      GameConfig.collectible.height * 2;
    if (x <= GameConfig.collectible.width * 2)
      x = GameConfig.collectible.width * 2;
    if (y <= GameConfig.collectible.height * 2)
      y = GameConfig.collectible.height * 2;
    return { x, y };
  }

  quantumPassed(
    itemsOnMap: number,
    roomName: string
  ): SerializableCollectible[] {
    const resultingCollectibles: SerializableCollectible[] = [];
    if (itemsOnMap + 1 >= GameConfig.collectible.maxAmountOnMap) {
      return resultingCollectibles;
    }

    if (Math.random() < 0.66) {
      const fuselageIds = [9, 10, 11, 12];
      const fuselagePiece: SerializableCollectible = {
        id: this.idStore.getNumberId(),
        itemId: fuselageIds[Math.floor(Math.random() * fuselageIds.length)],
        position: this.getRandomCollectiblePosition(),
        collidingWith: 0,
        roomName
      };
      resultingCollectibles.push(fuselagePiece);
    }

    // spawn a engine/turbo/tank
    if (itemsOnMap + 1 >= GameConfig.collectible.maxAmountOnMap)
      return resultingCollectibles;
    const engineIds = [0, 1, 2];
    const turboIds = [3, 4, 5];
    const tankIds = [6, 7, 8];
    const partIds = [engineIds, turboIds, tankIds];

    // Pick a part at random
    const part = partIds[Math.floor(Math.random() * partIds.length)];
    const id = this.idStore.getNumberId();
    const position = this.getRandomCollectiblePosition();
    const collidingWith = 0;

    const n = Math.random();
    if (n <= 0.1) return resultingCollectibles;
    else if (n <= 0.6)
      resultingCollectibles.push({
        id,
        itemId: part[0],
        position,
        collidingWith,
        roomName
      });
    else if (n <= 0.9)
      resultingCollectibles.push({
        id,
        itemId: part[1],
        position,
        collidingWith,
        roomName
      });
    else if (n <= 1)
      resultingCollectibles.push({
        id,
        itemId: part[2],
        position,
        collidingWith,
        roomName
      });

    return resultingCollectibles;
  }
}
