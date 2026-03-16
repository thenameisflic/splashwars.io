import {
  Player,
  SerializablePlayer,
  Cell,
  Projectile,
  Explosion,
  ChatMessage,
  Drone,
  RankingItem,
  PlayerConnectionData,
  Collectible,
  Arena,
  SerializableDrone,
  SerializableCollectible,
  SerializableProjectile,
  SerializableExplosion,
  Room
} from "../shared/entities";
import { Team, ArenaStatus } from "../shared/enums";
import { PlayerStatusMask } from "../shared/masks";

// Player events
export type PLAYER_CONNECTED = "Server/PLAYER_CONNECTED";
export const PLAYER_CONNECTED: PLAYER_CONNECTED = "Server/PLAYER_CONNECTED";
export type PLAYER_DISCONNECTED = "Server/PLAYER_DISCONNECTED";
export const PLAYER_DISCONNECTED: PLAYER_DISCONNECTED =
  "Server/PLAYER_DISCONNECTED";
export type PLAYER_UPDATED = "Server/PLAYER_UPDATED";
export const PLAYER_UPDATED: PLAYER_UPDATED = "Server/PLAYER_UPDATED";
export type NOTIFY_PLAYER_CREATED = "Server/NOTIFY_PLAYER_CREATED";
export const NOTIFY_PLAYER_CREATED: NOTIFY_PLAYER_CREATED =
  "Server/NOTIFY_PLAYER_CREATED";
export type NOTIFY_PLAYER_REMOVED = "Server/NOTIFY_PLAYER_REMOVED";
export const NOTIFY_PLAYER_REMOVED: NOTIFY_PLAYER_REMOVED =
  "Server/NOTIFY_PLAYER_REMOVED";
export type NOTIFY_PLAYER_UPDATED = "Server/NOTIFY_PLAYER_UPDATED";
export const NOTIFY_PLAYER_UPDATED: NOTIFY_PLAYER_UPDATED =
  "Server/NOTIFY_PLAYER_UPDATED";
export type NOTIFY_PAINTED_AMOUNT_UPDATED = "Server/NOTIFY_PAINTED_AMOUNT_UPDATED";
export const NOTIFY_PAINTED_AMOUNT_UPDATED: NOTIFY_PAINTED_AMOUNT_UPDATED =
  "Server/NOTIFY_PAINTED_AMOUNT_UPDATED";
export type PLAYER_PRESSED_KEY = "Server/PLAYER_PRESSED_KEY";
export const PLAYER_PRESSED_KEY: PLAYER_PRESSED_KEY =
  "Server/PLAYER_PRESSED_KEY";
export type PLAYER_RELEASED_KEY = "Server/PLAYER_RELEASED_KEY";
export const PLAYER_RELEASED_KEY: PLAYER_RELEASED_KEY =
  "Server/PLAYER_RELEASED_KEY";

// Bullet events
export type NOTIFY_BULLET_CREATED = "Server/NOTIFY_BULLET_CREATED";
export const NOTIFY_BULLET_CREATED: NOTIFY_BULLET_CREATED =
  "Server/NOTIFY_BULLET_CREATED";
export type NOTIFY_PROJECTILE_HIT_PLAYER = "Server/NOTIFY_PROJECTILE_HIT_PLAYER";
export const NOTIFY_PROJECTILE_HIT_PLAYER: NOTIFY_PROJECTILE_HIT_PLAYER =
  "Server/NOTIFY_PROJECTILE_HIT_PLAYER";
export type NOTIFY_PROJECTILE_HIT_DRONE = "Server/NOTIFY_PROJECTILE_HIT_DRONE";
export const NOTIFY_PROJECTILE_HIT_DRONE: NOTIFY_PROJECTILE_HIT_DRONE =
  "Server/NOTIFY_PROJECTILE_HIT_DRONE";

// Explosion events
export type NOTIFY_EXPLOSION_CREATED = "Server/NOTIFY_EXPLOSION_CREATED";
export const NOTIFY_EXPLOSION_CREATED: NOTIFY_EXPLOSION_CREATED =
  "Server/NOTIFY_EXPLOSION_CREATED";

// Message events
export type RECEIVED_CHAT_MESSAGE = "Server/RECEIVED_CHAT_MESSAGE";
export const RECEIVED_CHAT_MESSAGE: RECEIVED_CHAT_MESSAGE =
  "Server/RECEIVED_CHAT_MESSAGE";
export type NOTIFY_CHAT_MESSAGE_CREATED = "Server/NOTIFY_CHAT_MESSAGE_CREATED";
export const NOTIFY_CHAT_MESSAGE_CREATED: NOTIFY_CHAT_MESSAGE_CREATED =
  "Server/NOTIFY_CHAT_MESSAGE_CREATED";

// Drone events
export type NOTIFY_DRONE_UPDATED = "Server/NOTIFY_DRONE_UPDATED";
export const NOTIFY_DRONE_UPDATED: NOTIFY_DRONE_UPDATED =
  "Server/NOTIFY_DRONE_UPDATED";
export type NOTIFY_DRONE_HIT_PLAYER = "Server/NOTIFY_DRONE_HIT_PLAYER";
export const NOTIFY_DRONE_HIT_PLAYER: NOTIFY_DRONE_HIT_PLAYER =
  "Server/NOTIFY_DRONE_HIT_PLAYER";

// Ranking events
export type NOTIFY_RANKING_UPDATED = "Server/NOTIFY_RANKING_UPDATED";
export const NOTIFY_RANKING_UPDATED: NOTIFY_RANKING_UPDATED =
  "Server/NOTIFY_RANKING_UPDATED";

// Collectible events
export type NOTIFY_COLLECTIBLE_CREATED = "Server/NOTIFY_COLLECTIBLE_CREATED";
export const NOTIFY_COLLECTIBLE_CREATED: NOTIFY_COLLECTIBLE_CREATED =
  "Server/NOTIFY_COLLECTIBLE_CREATED";
export type NOTIFY_COLLECTIBLE_OBTAINED = "Server/NOTIFY_COLLECTIBLE_OBTAINED";
export const NOTIFY_COLLECTIBLE_OBTAINED: NOTIFY_COLLECTIBLE_OBTAINED =
  "Server/NOTIFY_COLLECTIBLE_OBTAINED";
export type NOTIFY_COLLECTIBLES_STORED = "Server/NOTIFY_COLLECTIBLES_STORED";
export const NOTIFY_COLLECTIBLES_STORED: NOTIFY_COLLECTIBLES_STORED =
  "Server/NOTIFY_COLLECTIBLES_STORED";

// Medal Events
export type ADD_MEDAL = "Server/ADD_MEDAL";
export const ADD_MEDAL: ADD_MEDAL = "Server/ADD_MEDAL";
export type NOTIFY_MEDAL_ADDED = "Server/NOTIFY_MEDAL_ADDED";
export const NOTIFY_MEDAL_ADDED: NOTIFY_MEDAL_ADDED =
  "Server/NOTIFY_MEDAL_ADDED";

// Arena Events
export type SET_ARENA_STATUS = "Server/SET_ARENA_STATUS";
export const SET_ARENA_STATUS: SET_ARENA_STATUS = "Server/SET_ARENA_STATUS";
export type SET_ARENA_WINNER_TEAM = "Server/SET_ARENA_WINNER_TEAM";
export const SET_ARENA_WINNER_TEAM: SET_ARENA_WINNER_TEAM =
  "Server/SET_ARENA_WINNER_TEAM";

export type SET_USER_ID = "Server/SET_USER_ID";
export const SET_USER_ID: SET_USER_ID = "Server/SET_USER_ID";

export type SET_SESSION_ID = "Server/SET_SESSION_ID";
export const SET_SESSION_ID: SET_SESSION_ID = "Server/SET_SESSION_ID";

export type SET_ROOM = "Server/SET_ROOM";
export const SET_ROOM: SET_ROOM = "Server/SET_ROOM";

export type PlayerConnectedEvent = {
  type: PLAYER_CONNECTED;
  playerId: number;
  connectionData: PlayerConnectionData;
  token: string;
};

export type SetUserId = {
  type: SET_USER_ID;
  playerId: number;
  userId: string;
};

export type SetSessionId = {
  type: SET_SESSION_ID;
  playerId: number;
  sessionId: string;
};

export type PlayerDisconnectedEvent = {
  type: PLAYER_DISCONNECTED;
  playerId: number;
};

export type PlayerUpdatedEvent = {
  type: PLAYER_UPDATED;
  player: Player;
};

export type PlayerPressedKey = {
  type: PLAYER_PRESSED_KEY;
  playerId: number;
  keyCode: number;
};

export type PlayerReleasedKey = {
  type: PLAYER_RELEASED_KEY;
  playerId: number;
  keyCode: number;
};

export type NotifyPlayerCreatedEvent = {
  type: NOTIFY_PLAYER_CREATED;
  player: SerializablePlayer;
  existingPlayers: SerializablePlayer[];
  paintedCells: Cell[];
  drones: SerializableDrone[];
  collectibles: SerializableCollectible[];
  arena: Arena;
};

export type NotifyPlayerRemovedEvent = {
  type: NOTIFY_PLAYER_REMOVED;
  player: SerializablePlayer;
};

export type NotifyPlayerUpdatedEvent = {
  type: NOTIFY_PLAYER_UPDATED;
  player: SerializablePlayer;
};

export type NotifyBulletCreatedEvent = {
  type: NOTIFY_BULLET_CREATED;
  bullet: SerializableProjectile;
};

export type NotifyProjectileHitPlayerEvent = {
  type: NOTIFY_PROJECTILE_HIT_PLAYER;
  playerId: number;
  projectile: SerializableProjectile;
};

export type NotifyProjectileHitDroneEvent = {
  type: NOTIFY_PROJECTILE_HIT_DRONE;
  droneId: number;
  droneRotation: number;
  projectile: SerializableProjectile;
  roomName: string;
};

export type NotifyExplosionCreatedEvent = {
  type: NOTIFY_EXPLOSION_CREATED;
  explosion: SerializableExplosion;
};

export type ReceivedChatMessageEvent = {
  type: RECEIVED_CHAT_MESSAGE;
  message: ChatMessage;
};

export type NotifyChatMessageCreatedEvent = {
  type: NOTIFY_CHAT_MESSAGE_CREATED;
  message: ChatMessage;
  roomName: string;
};

export type NotifyDroneUpdatedEvent = {
  type: NOTIFY_DRONE_UPDATED;
  drone: SerializableDrone;
};

export type NotifyDroneHitPlayer = {
  type: NOTIFY_DRONE_HIT_PLAYER;
  drone: SerializableDrone;
  player: SerializablePlayer;
};

export type NotifyRankingUpdated = {
  type: NOTIFY_RANKING_UPDATED;
  ranking: RankingItem[];
};

export type NotifyPaintedAmountUpdated = {
  type: NOTIFY_PAINTED_AMOUNT_UPDATED;
  amount: number;
  player: SerializablePlayer;
};

export type NotifyCollectibleCreated = {
  type: NOTIFY_COLLECTIBLE_CREATED;
  collectible: SerializableCollectible;
};

export type NotifyCollectibleObtained = {
  type: NOTIFY_COLLECTIBLE_OBTAINED;
  collectible: SerializableCollectible;
  obtainerId: number;
};

export type NotifyCollectiblesStored = {
  type: NOTIFY_COLLECTIBLES_STORED;
  playerId: number;
  collectibles: number[];
  roomName: string;
};

export type NotifyMedalAdded = {
  type: NOTIFY_MEDAL_ADDED;
  medalId: number;
  userId: string;
};

export type AddMedal = {
  type: ADD_MEDAL;
  medalId: number;
  userId: string;
};

export type SetArenaStatus = {
  type: SET_ARENA_STATUS;
  status: ArenaStatus;
  roomName: string;
};

export type SetArenaWinnerTeam = {
  type: SET_ARENA_WINNER_TEAM;
  team: Team;
  roomName: string;
};

export type SetRoom = {
  type: SET_ROOM;
  playerId: number;
  room: Room;
};
