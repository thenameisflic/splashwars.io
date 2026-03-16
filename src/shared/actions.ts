import {
  Player,
  SerializablePlayer,
  Cell,
  Projectile,
  ChatMessage,
  Drone,
  SerializableExplosion,
  SerializableProjectile,
  SerializableCollectible,
  SerializableDrone,
  Collectible
} from "./entities";
import { FireType, PlayerStatusFlag, ArenaStatus } from "./enums";
import { DroneStatusMask } from "./masks";

// World Actions
export type WORLD_STEP = "TS/WORLD_STEP";
export const WORLD_STEP: WORLD_STEP = "TS/WORLD_STEP";

// Other Actions
export type OtherAction = { type: "" };
export const OtherAction: OtherAction = { type: "" };

// Player Actions
export type ADD_PLAYER = "TS/ADD_PLAYER";
export const ADD_PLAYER: ADD_PLAYER = "TS/ADD_PLAYER";
export type REMOVE_PLAYER = "TS/REMOVE_PLAYER";
export const REMOVE_PLAYER: REMOVE_PLAYER = "TS/REMOVE_PLAYER";
export type SET_PLAYER_ID = "TS/SET_PLAYER_ID";
export const SET_PLAYER_ID: SET_PLAYER_ID = "TS/SET_PLAYER_ID";
export type UPDATE_PLAYER = "TS/UPDATE_PLAYER";
export const UPDATE_PLAYER: UPDATE_PLAYER = "TS/UPDATE_PLAYER";
export type UPDATE_FIRE_COOLDOWN = "TS/UPDATE_FIRE_COOLDOWN";
export const UPDATE_FIRE_COOLDOWN: UPDATE_FIRE_COOLDOWN =
  "TS/UPDATE_FIRE_COOLDOWN";
export type SET_PLAYER_FLAG = "TS/SET_PLAYER_FLAG";
export const SET_PLAYER_FLAG: SET_PLAYER_FLAG = "TS/SET_PLAYER_FLAG";
export type UNSET_PLAYER_FLAG = "TS/UNSET_PLAYER_FLAG";
export const UNSET_PLAYER_FLAG: UNSET_PLAYER_FLAG = "TS/UNSET_PLAYER_FLAG";
export type INCREASE_PLAYER_EXPERIENCE_ACTION = "TS/INCREASE_PLAYER_EXPERIENCE_ACTION";
export const INCREASE_PLAYER_EXPERIENCE_ACTION: INCREASE_PLAYER_EXPERIENCE_ACTION =
  "TS/INCREASE_PLAYER_EXPERIENCE_ACTION";
export type INCREASE_PLAYER_ACCUMULATED_PAINT = "TS/INCREASE_PLAYER_ACCUMULATED_PAINT";
export const INCREASE_PLAYER_ACCUMULATED_PAINT: INCREASE_PLAYER_ACCUMULATED_PAINT =
  "TS/INCREASE_PLAYER_ACCUMULATED_PAINT";
export type SET_PLAYER_ACCUMULATED_PAINT = "TS/SET_PLAYER_ACCUMULATED_PAINT";
export const SET_PLAYER_ACCUMULATED_PAINT: SET_PLAYER_ACCUMULATED_PAINT =
  "TS/SET_PLAYER_ACCUMULATED_PAINT";
export type SET_USER_ID = "TS/SET_USER_ID";
export const SET_USER_ID: SET_USER_ID = "TS/SET_USER_ID";

// Cell Actions
export type UPDATE_CELL = "TS/UPDATE_CELL";
export const UPDATE_CELL: UPDATE_CELL = "TS/UPDATE_CELL";
export type UPDATE_ALL_CELLS = "TS/UPDATE_ALL_CELLS";
export const UPDATE_ALL_CELLS: UPDATE_ALL_CELLS = "TS/UPDATE_ALL_CELLS";

// Bullet actions
export type ADD_BULLET = "TS/ADD_BULLET";
export const ADD_BULLET: ADD_BULLET = "TS/ADD_BULLET";
export type PROJECTILE_HIT_PLAYER = "TS/PROJECTILE_HIT_PLAYER";
export const PROJECTILE_HIT_PLAYER: PROJECTILE_HIT_PLAYER =
  "TS/PROJECTILE_HIT_PLAYER";
export type PROJECTILE_HIT_DRONE = "TS/PROJECTILE_HIT_DRONE";
export const PROJECTILE_HIT_DRONE: PROJECTILE_HIT_DRONE =
  "TS/PROJECTILE_HIT_DRONE";

// Explosion actions
export type ADD_EXPLOSION = "TS/ADD_EXPLOSION";
export const ADD_EXPLOSION: ADD_EXPLOSION = "TS/ADD_EXPLOSION";

// Chat actions
export type ADD_CHAT_MESSAGE = "TS/ADD_CHAT_MESSAGE";
export const ADD_CHAT_MESSAGE: ADD_CHAT_MESSAGE = "TS/ADD_CHAT_MESSAGE";

// Drone actions
export type UPDATE_DRONE = "TS/UPDATE_DRONE";
export const UPDATE_DRONE: UPDATE_DRONE = "TS/UPDATE_DRONE";
export type DRONE_HIT_PLAYER = "TS/DRONE_HIT_PLAYER";
export const DRONE_HIT_PLAYER: DRONE_HIT_PLAYER = "TS/DRONE_HIT_PLAYER";

// Collectible actions
export type ADD_COLLECTIBLE = "TS/ADD_COLLECTIBLE";
export const ADD_COLLECTIBLE: ADD_COLLECTIBLE = "TS/ADD_COLLECTIBLE";
export type OBTAIN_COLLECTIBLE = "TS/OBTAIN_COLLECTIBLE";
export const OBTAIN_COLLECTIBLE: OBTAIN_COLLECTIBLE = "TS/OBTAIN_COLLECTIBLE";
export type REGISTER_COLLECTIBLES_STORED = "TS/REGISTER_COLLECTIBLES_STORED";
export const REGISTER_COLLECTIBLES_STORED: REGISTER_COLLECTIBLES_STORED =
  "TS/REGISTER_COLLECTIBLES_STORED";
export type SET_ARENA_STATUS = "TS/SET_ARENA_STATUS";
export const SET_ARENA_STATUS: SET_ARENA_STATUS = "TS/SET_ARENA_STATUS";
export type SET_ARENA_ID = "TS/SET_ARENA_ID";
export const SET_ARENA_ID: SET_ARENA_ID = "TS/SET_ARENA_ID";
export type SET_ROOM = "TS/SET_ROOM";
export const SET_ROOM: SET_ROOM = "TS/SET_ROOM";

export type WorldStepAction = {
  type: WORLD_STEP;
  isInterval: boolean;
  deltaTime: number;
  players: SerializablePlayer[];
  drones: SerializableDrone[];
};

export type AddPlayerAction = {
  type: ADD_PLAYER;
  player: SerializablePlayer;
};

export type SetPlayerIdAction = {
  type: SET_PLAYER_ID;
  playerId: number;
};

export type RemovePlayerAction = {
  type: REMOVE_PLAYER;
  playerId: number;
};

export type SetUserId = {
  type: SET_USER_ID;
  playerId: number;
  userId: string;
};

export type UpdatePlayerAction = {
  type: UPDATE_PLAYER;
  player: Player;
};

export type SetPlayerFlagAction = {
  type: SET_PLAYER_FLAG;
  playerId: number;
  flag: PlayerStatusFlag;
};

export type UnsetPlayerFlagAction = {
  type: UNSET_PLAYER_FLAG;
  playerId: number;
  flag: PlayerStatusFlag;
};

export type UpdateCellAction = {
  type: UPDATE_CELL;
  cell: Cell;
};

export type UpdateAllCellsAction = {
  type: UPDATE_ALL_CELLS;
  team: number;
};

export type UpdateFireCooldownAction = {
  type: UPDATE_FIRE_COOLDOWN;
  playerId: number;
  fireCooldown: number;
};

export type AddBulletAction = {
  type: ADD_BULLET;
  bullet: SerializableProjectile;
};

export type ProjectileHitPlayerAction = {
  type: PROJECTILE_HIT_PLAYER;
  projectile: SerializableProjectile;
  playerId: number;
};

export type ProjectileHitDroneAction = {
  type: PROJECTILE_HIT_DRONE;
  projectile: SerializableProjectile;
  droneId: number;
  droneRotation: number;
  droneStatusMask: DroneStatusMask;
};

export type AddChatMessageAction = {
  type: ADD_CHAT_MESSAGE;
  message: ChatMessage;
};

export type UpdateDroneAction = {
  type: UPDATE_DRONE;
  drone: Drone;
};

export type DroneHitPlayerAction = {
  type: DRONE_HIT_PLAYER;
  playerId: number;
};

export type AddExplosionAction = {
  type: ADD_EXPLOSION;
  explosion: SerializableExplosion;
};

export type IncreasePlayerExperienceAction = {
  type: INCREASE_PLAYER_EXPERIENCE_ACTION;
  playerId: number;
  amount: number;
};

export type IncreasePlayerAccumulatedPaint = {
  type: INCREASE_PLAYER_ACCUMULATED_PAINT;
  playerId: number;
  amount: number;
};

export type SetPlayerAccumulatedPaint = {
  type: SET_PLAYER_ACCUMULATED_PAINT;
  playerId: number;
  accumulatedPaint: number;
};

export type AddCollectible = {
  type: ADD_COLLECTIBLE;
  collectible: SerializableCollectible;
};

export type ObtainCollectible = {
  type: OBTAIN_COLLECTIBLE;
  collectibleId: number;
  itemId: number;
  obtainerId: number;
};

export type RegisterCollectiblesStored = {
  type: REGISTER_COLLECTIBLES_STORED;
  playerId: number;
  collectibles: number[];
};

export type SetArenaStatusAction = {
  type: SET_ARENA_STATUS;
  status: ArenaStatus;
  roomName: string;
};

export type SetArenaIdAction = {
  type: SET_ARENA_ID;
  roomName: string;
  id: string;
};

export type SetRoom = {
  type: SET_ROOM;
  roomName: string;
  playerId: number;
};
