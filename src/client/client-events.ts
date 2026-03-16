import {
  Player,
  SerializablePlayer,
  Cell,
  Projectile,
  ChatMessage,
  Drone,
  RankingItem,
  Explosion,
  PlayerConnectionData,
  Collectible,
  Room,
  SerializableProjectile
} from "../shared/entities";
import { ArenaStatus, Team } from "../shared/enums";

export type PRESSED_KEY = "Game/PRESSED_KEY";
export const PRESSED_KEY: PRESSED_KEY = "Game/PRESSED_KEY";
export type RELEASED_KEY = "Game/RELEASED_KEY";
export const RELEASED_KEY: RELEASED_KEY = "Game/RELEASED_KEY";
export type TYPED_MESSAGE = "Game/TYPED_MESSAGE";
export const TYPED_MESSAGE: TYPED_MESSAGE = "Game/TYPED_MESSAGE";
export type RESPAWN_PLAYER = "Game/RESPAWN_PLAYER";
export const RESPAWN_PLAYER: RESPAWN_PLAYER = "Game/RESPAWN_PLAYER";
export type NETWORK_USER_ID_RECEIVED = "Game/NETWORK_USER_ID_RECEIVED";
export const NETWORK_USER_ID_RECEIVED: NETWORK_USER_ID_RECEIVED =
  "Game/NETWORK_USER_ID_RECEIVED";
export type NETWORK_PLAY_SECTION_ID_RECEIVED = "Game/NETWORK_PLAY_SECTION_ID_RECEIVED";
export const NETWORK_PLAY_SECTION_ID_RECEIVED: NETWORK_PLAY_SECTION_ID_RECEIVED =
  "Game/NETWORK_PLAY_SECTION_ID_RECEIVED";
export type NETWORK_PLAYER_RECEIVED = "Game/NETWORK_PLAYER_RECEIVED";
export const NETWORK_PLAYER_RECEIVED: NETWORK_PLAYER_RECEIVED =
  "Game/NETWORK_PLAYER_RECEIVED";
export type NETWORK_BULLET_RECEIVED = "Game/NETWORK_BULLET_RECEIVED";
export const NETWORK_BULLET_RECEIVED: NETWORK_BULLET_RECEIVED =
  "Game/NETWORK_BULLET_RECEIVED";
export type NETWORK_EXPLOSION_RECEIVED = "Game/NETWORK_EXPLOSION_RECEIVED";
export const NETWORK_EXPLOSION_RECEIVED: NETWORK_EXPLOSION_RECEIVED =
  "Game/NETWORK_EXPLOSION_RECEIVED";
export type NETWORK_PROJECTILE_HIT = "Game/NETWORK_PROJECTILE_HIT";
export const NETWORK_PROJECTILE_HIT: NETWORK_PROJECTILE_HIT =
  "Game/NETWORK_PROJECTILE_HIT";
export type NETWORK_DRONE_HIT_PLAYER = "Game/NETWORK_DONE_HIT_PLAYER";
export const NETWORK_DRONE_HIT_PLAYER: NETWORK_DRONE_HIT_PLAYER =
  "Game/NETWORK_DONE_HIT_PLAYER";
export type NETWORK_PLAYER_ID_RECEIVED = "Game/NETWORK_PLAYER_ID_RECEIVED";
export const NETWORK_PLAYER_ID_RECEIVED: NETWORK_PLAYER_ID_RECEIVED =
  "Game/NETWORK_PLAYER_ID_RECEIVED";
export type NETWORK_PLAYER_REMOVED = "Game/NETWORK_PLAYER_REMOVED";
export const NETWORK_PLAYER_REMOVED: NETWORK_PLAYER_REMOVED =
  "Game/NETWORK_PLAYER_REMOVED";
export type NETWORK_PLAYER_UPDATED = "Game/NETWORK_PLAYER_UPDATED";
export const NETWORK_PLAYER_UPDATED: NETWORK_PLAYER_UPDATED =
  "Game/NETWORK_PLAYER_UPDATED";
export type NETWORK_DRONE_UPDATED = "Game/NETWORK_DRONE_UPDATED";
export const NETWORK_DRONE_UPDATED: NETWORK_DRONE_UPDATED =
  "Game/NETWORK_DRONE_UPDATED";
export type NETWORK_CELL_UPDATED = "Game/NETWORK_CELL_UPDATED";
export const NETWORK_CELL_UPDATED: NETWORK_CELL_UPDATED =
  "Game/NETWORK_CELL_UPDATED";
export type NETWORK_RANKING_UPDATED = "Game/NETWORK_RANKING_UPDATED";
export const NETWORK_RANKING_UPDATED: NETWORK_RANKING_UPDATED =
  "Game/NETWORK_RANKING_UPDATED";
export type NETWORK_CHAT_MESSAGE_RECEIVED = "Game/NETWORK_CHAT_MESSAGE_RECEIVED";
export const NETWORK_CHAT_MESSAGE_RECEIVED: NETWORK_CHAT_MESSAGE_RECEIVED =
  "Game/NETWORK_CHAT_MESSAGE_RECEIVED";
export type NETWORK_ACCUMULATED_PAINT_UPDATED = "Game/NETWORK_ACCUMULATED_PAINT_UPDATED";
export const NETWORK_ACCUMULATED_PAINT_UPDATED: NETWORK_ACCUMULATED_PAINT_UPDATED =
  "Game/NETWORK_ACCUMULATED_PAINT_UPDATED";
export type NETWORK_COLLECTIBLE_RECEIVED = "Game/NETWORK_COLLECTIBLE_RECEIVED";
export const NETWORK_COLLECTIBLE_RECEIVED: NETWORK_COLLECTIBLE_RECEIVED =
  "Game/NETWORK_COLLECTIBLE_RECEIVED";
export type NOTIFY_PLAYER_UPDATED = "Game/NOTIFY_PLAYER_UPDATED";
export const NOTIFY_PLAYER_UPDATED: NOTIFY_PLAYER_UPDATED =
  "Game/NOTIFY_PLAYER_UPDATED";
export type NOTIFY_PLAYER_TYPED_MESSAGE = "Game/NOTIFY_PLAYER_TYPED_MESSAGE";
export const NOTIFY_PLAYER_TYPED_MESSAGE: NOTIFY_PLAYER_TYPED_MESSAGE =
  "Game/NOTIFY_PLAYER_TYPED_MESSAGE";
export type NOTIFY_PLAYER_LEFT_PAGE = "Game/NOTIFY_PLAYER_LEFT_PAGE";
export const NOTIFY_PLAYER_LEFT_PAGE: NOTIFY_PLAYER_LEFT_PAGE =
  "Game/NOTIFY_PLAYER_LEFT_PAGE";
export type NETWORK_COLLECTIBLE_OBTAINED = "Game/NETWORK_COLLECTIBLE_OBTAINED";
export const NETWORK_COLLECTIBLE_OBTAINED: NETWORK_COLLECTIBLE_OBTAINED =
  "Game/NETWORK_COLLECTIBLE_OBTAINED";
export type NETWORK_COLLECTIBLES_STORED = "Game/NETWORK_COLLECTIBLES_STORED";
export const NETWORK_COLLECTIBLES_STORED: NETWORK_COLLECTIBLES_STORED =
  "Game/NETWORK_COLLECTIBLES_STORED";
export type NETWORK_MEDAL_RECEIVED = "Game/NETWORK_MEDAL_RECEIVED";
export const NETWORK_MEDAL_RECEIVED: NETWORK_MEDAL_RECEIVED =
  "Game/NETWORK_MEDAL_RECEIVED";
export type NETWORK_SESSION_ID_RECEIVED = "Game/NETWORK_SESSION_ID_RECEIVED";
export const NETWORK_SESSION_ID_RECEIVED: NETWORK_SESSION_ID_RECEIVED =
  "Game/NETWORK_SESSION_ID_RECEIVED";
export type NETWORK_ARENA_STATUS_RECEIVED = "Game/NETWORK_ARENA_STATUS_RECEIVED";
export const NETWORK_ARENA_STATUS_RECEIVED: NETWORK_ARENA_STATUS_RECEIVED =
  "Game/NETWORK_ARENA_STATUS_RECEIVED";
export type NETWORK_ARENA_WINNER_TEAM_RECEIVED = "Game/NETWORK_ARENA_WINNER_TEAM_RECEIVED";
export const NETWORK_ARENA_WINNER_TEAM_RECEIVED: NETWORK_ARENA_WINNER_TEAM_RECEIVED =
  "Game/NETWORK_ARENA_WINNER_TEAM_RECEIVED";
export type NETWORK_ROOM_RECEIVED = "Game/NETWORK_ROOM_RECEIVED";
export const NETWORK_ROOM_RECEIVED: NETWORK_ROOM_RECEIVED =
  "Game/NETWORK_ROOM_RECEIVED";

export type PressedKeyEvent = {
  type: PRESSED_KEY;
  keyCode: number;
};

export type ReleasedKeyEvent = {
  type: RELEASED_KEY;
  keyCode: number;
};

export type TypedMessageEvent = {
  type: TYPED_MESSAGE;
  playerId: number;
  message: string;
};

export type NetworkUserIdReceived = {
  type: NETWORK_USER_ID_RECEIVED;
  userId: string;
};

export type NetworkPlaySectionIdReceived = {
  type: NETWORK_PLAY_SECTION_ID_RECEIVED;
  playSectionId: string;
};

export type NetworkPlayerReceivedEvent = {
  type: NETWORK_PLAYER_RECEIVED;
  player: SerializablePlayer;
};

export type NetworkPlayerIdReceivedEvent = {
  type: NETWORK_PLAYER_ID_RECEIVED;
  playerId: number;
};

export type NetworkBulletReceivedEvent = {
  type: NETWORK_BULLET_RECEIVED;
  bullet: Projectile;
};

export type NetworkExplosionReceivedEvent = {
  type: NETWORK_EXPLOSION_RECEIVED;
  explosion: Explosion;
};

export type NetworkPlayerRemovedEvent = {
  type: NETWORK_PLAYER_REMOVED;
  playerId: number;
};

export type NetworkPlayerUpdatedEvent = {
  type: NETWORK_PLAYER_UPDATED;
  player: Player;
};

export type NetworkCellUpdatedEvent = {
  type: NETWORK_CELL_UPDATED;
  cell: Cell;
};

export type NetworkDroneUpdatedEvent = {
  type: NETWORK_DRONE_UPDATED;
  drone: Drone;
};

export type NetworkProjectileHitEvent = {
  type: NETWORK_PROJECTILE_HIT;
  playerId?: number;
  projectile: SerializableProjectile;
  droneId?: number;
  droneRotation?: number;
};

export type NetworkChatMessageReceivedEvent = {
  type: NETWORK_CHAT_MESSAGE_RECEIVED;
  message: ChatMessage;
};

export type NetworkDroneHitPlayerEvent = {
  type: NETWORK_DRONE_HIT_PLAYER;
  playerId: number;
};

export type NotifyPlayerTypedMessage = {
  type: NOTIFY_PLAYER_TYPED_MESSAGE;
  message: ChatMessage;
};

export type NotifyPlayerLeftPage = {
  type: NOTIFY_PLAYER_LEFT_PAGE;
  playerId: number;
};

export type RespawnPlayerEvent = {
  type: RESPAWN_PLAYER;
  connectionData: PlayerConnectionData;
};

export type NetworkRankingUpdatedEvent = {
  type: NETWORK_RANKING_UPDATED;
  ranking: RankingItem[];
};

export type NetworkAccumulatedPaintUpdated = {
  type: NETWORK_ACCUMULATED_PAINT_UPDATED;
  amount: number;
};

export type NetworkCollectibleReceived = {
  type: NETWORK_COLLECTIBLE_RECEIVED;
  collectible: Collectible;
};

export type NetworkCollectibleObtained = {
  type: NETWORK_COLLECTIBLE_OBTAINED;
  collectibleId: number;
  obtainerId: number;
};

export type NetworkCollectiblesStored = {
  type: NETWORK_COLLECTIBLES_STORED;
  playerId: number;
  collectibles: number[];
};

export type NetworkMedalReceived = {
  type: NETWORK_MEDAL_RECEIVED;
  medalId: number;
  userId: string;
};

export type NetworkSessionIdReceived = {
  type: NETWORK_SESSION_ID_RECEIVED;
  sessionId: string;
};

export type NetworkArenaStatusReceived = {
  type: NETWORK_ARENA_STATUS_RECEIVED;
  status: ArenaStatus;
};

export type NetworkArenaWinnerTeamReceived = {
  type: NETWORK_ARENA_WINNER_TEAM_RECEIVED;
  team: Team;
};

export type NetworkRoomReceived = {
  type: NETWORK_ROOM_RECEIVED;
  room: Room;
};
