import { Team, FireType, ShipType, ArenaStatus } from "./enums";
import { PlayerStatusMask, DroneStatusMask } from "./masks";
import { Skill } from "../../config/skill-trees";
import { ObjectID } from "bson";
import { Request } from "body-parser/node_modules/@types/express";

export interface PlaySection {
  startedAt: Date;
  shipId: string;
  weaponId: number;
  kills: number;
  paintPercentage: number;
  duration: number;
  score: number;
  sessionId: string;
  userId: string;
}

export interface IdentifiablePlaySection extends PlaySection {
  _id: string;
}

export interface UserArenaRanking {
  totalVictories: number;
}

export interface UnauthenticatedUser {
  createdAt: Date;
  updatedAt: Date;
  name?: string;
  facebookId?: string;
  level: number;
  experience: number;
  collectibles?: number[];
  ships?: string[];
  arena?: UserArenaRanking;
  settings?: {
    name: string;
    shipId?: string;
    weaponId?: number;
    titleId?: number;
  };
  skills?: number[];
  summer?: {
    goldenTickets: number;
    tickets: number;
  };
  claimedNotificationReward?: boolean;
  campaigns?: any;
  medals?: number[];
  latestExperimentCheckAt?: Date;
  experiments?: string[];
  gold?: number;
}

export interface User extends UnauthenticatedUser {
  auth?: {
    username?: string;
    facebookId?: string;
    email: string;
    realName?: string;
    avatarUrl?: string;
    password?: string;
  };
}

export interface IdentifiableUser extends User {
  _id: string;
}

export interface PlayerConnectionData {
  name: string;
  weaponId: number;
  shipId: string;
  userId: string;
  titleId: number;
  sessionId: string;
  roomName: string;
  team: number;
}

export interface Player {
  id: number;
  position: {
    x: number;
    y: number;
  };
  rotation: number;
  statusMask: PlayerStatusMask;
  fireType: FireType;
  shipType: ShipType;
  remainingTurbo: number;
  health: number;
}

export interface Projectile {
  id: number;
  sourceId: number;
  sourceType: number;
  team: Team;
  position: {
    x: number;
    y: number;
  };
  rotation: number;
  fireType: number;
  time: number; // uint8, represented in centiseconds
  origin: {
    x: number;
    y: number;
  };
  sineDirection: number;
}

export interface SerializableProjectile extends Projectile {
  hit?: any;
  roomName: string;
}

export interface Explosion extends Projectile {}
export interface SerializableExplosion
  extends Explosion,
    SerializableProjectile {}

export interface SerializablePlayer extends Player {
  team: Team;
  name: string;
  fireCooldown: number;
  slowdownCooldown: number;
  invulnerabilityCooldown: number;
  rushCooldown: number;
  kills: number;
  experience: number;
  accumulatedPaint: number;
  duration: number;
  totalPaint: number;
  playSectionId: string;
  userId: string;
  accumulatedPaintCooldown: number;
  titleId: number;
  shouldStoreCollectibles: boolean;
  collectibles: number[];
  shipLevel: number;
  skills: Skill[];
  roomName: string;
}

export interface Cell {
  id: number; // uint8
  playerId: number; // uint16
  team: Team; // uint8
  roomName: string;
}

export interface ChatMessage {
  playerId: number;
  content: string;
}

export interface Drone {
  id: number; // uint8
  playerId: number; // uint16
  team: number; // uint8
  position: {
    x: number;
    y: number;
  };
  rotation: number;
  statusMask: DroneStatusMask;
}

export interface SerializableDrone extends Drone {
  hit?: SerializablePlayer;
  fireCooldown: number;
  roomName: string;
}

export interface RankingItem {
  team: Team;
  percentage: number;
  kills: number;
  players: SerializablePlayer[];
}

export interface PaintExplosion {
  position: {
    x: number;
    y: number;
  };
  team: Team;
  impact: number;
  repeatAmount: number;
}

export interface Collider {
  id: number;
  position: {
    x: number;
    y: number;
  };
}

export interface Collectible extends Collider {
  itemId: number;
}

export interface SerializableCollider extends Collider {
  collidingWith: number;
}

export interface SerializableCollectible
  extends Collectible,
    SerializableCollider {
  roomName: string;
}

export interface Experiment {
  name: string;
  createdAt: Date;
}

export interface IdentifiableExperiment extends Experiment {
  _id: string;
}

export interface Session {
  createdAt: Date;
}

export interface IdentifiableSession extends Session {
  _id: string;
}

export interface Arena {
  roomName: string;
  createdAt: Date;
  status: ArenaStatus;
}

export interface IdentifiableArena extends Arena {
  _id: string;
}

export interface ServerGameState {
  players: SerializablePlayer[];
  cells: Cell[];
  bullets: SerializableProjectile[];
  messages: ChatMessage[];
  drones: SerializableDrone[];
  explosions: SerializableExplosion[];
  collectibles: SerializableCollectible[];
  arena: IdentifiableArena[];
}

export interface UserRequest extends Request {
  user: IdentifiableUser | null;
}

export interface Room {
  name: string;
  label: string;
  width: number;
  height: number;
  time: number;
  disabled: boolean;
}
