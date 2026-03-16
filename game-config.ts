import teams from "./config/teams";
import fireTypes from "./config/fire-types";
import evolution from "./config/evolution";
import weapons from "./config/weapons";
import ships from "./config/ships";
import userEvolution from "./config/user-evolution";
import titles from "./config/titles";
import items from "./config/items";
import skillTrees from "./config/skill-trees";
import medalCategories from "./config/medal-categories";
import medals from "./config/medals";
import rooms from "./config/rooms";
import { Skill } from "./config/skill-trees";
import { CraftableIngredientType } from "./src/shared/enums";

// Level settings
const VERTICAL_AMOUNT_OF_CELLS = 27;
const HORIZONTAL_AMOUNT_OF_CELLS = 40;
const CELL_SIZE = 50;
const TOTAL_DRONES = 5;

// Mobile settings
const MOBILE_SCALE = 0.65;

// Player settings
const PLAYER_SPEED = 0.1;
const PLAYER_ROTATION_SPEED = 0.1;
const PLAYER_SIZE = 45;
const PLAYER_INVULNERABILITY_TIME = 3;

// Exp rates
const HIT_DRONE_EXP = 10;
const HIT_PLAYER_EXP = 20;

// Shield settings
const SHIELD_SIZE = 65;
const SHIELD_EFFECT_RADIUS = 35;
const SHIELD_VISUAL_EFFECT_RADIUS = 7;
const SHIELD_THRESHOLD = 50;

// Drone
const DRONE_SPEED = 0.125;
const DRONE_TURBO_SPEED = 0.215;
const DRONE_SIZE = 35;
const DRONE_FIRE_COOLDOWN = 1;

// Explosions
const EXPLOSION_DURATION_DECASECONDS = 4;

// UI
const CHAT_WIDTH = 400;

// Ranking
const RANKING_MAX = 10; // Limited by amount of .ranking-item spans in index.html
const LEVEL_WIDTH = CELL_SIZE * HORIZONTAL_AMOUNT_OF_CELLS;
const LEVEL_HEIGHT = CELL_SIZE * VERTICAL_AMOUNT_OF_CELLS;

export const GameConfig = {
  level: {
    width: LEVEL_WIDTH,
    height: LEVEL_HEIGHT,
    tilewidth: CELL_SIZE,
    tileheight: CELL_SIZE
  },
  arena: {
    radius: 200,
    totalCells: 41, // Obtained by calling TileUtils.isInArena with all cells, then removing some to make it easier for players to complete
    activationCooldownSeconds: 5,
    minimumPlayers: 3
  },
  expRates: {
    hitDrone: HIT_DRONE_EXP,
    hitPlayer: HIT_PLAYER_EXP
  },
  mobile: {
    scale: MOBILE_SCALE
  },
  ads: {
    repeatRate: 5 // How many play sections should we wait before showing ads again
  },
  shop: [
    {
      name: "ticket",
      label: "Ticket",
      description: "",
      price: 120,
      image: "/assets/img/ticket.svg"
    },
    {
      name: "golden-ticket",
      label: "Golden ticket",
      description: "",
      price: 300,
      image: "/assets/img/golden-ticket.svg"
    }
  ],
  tank: {
    speed: PLAYER_SPEED,
    rotationSpeed: PLAYER_ROTATION_SPEED,
    rushSpeed: 0.3,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    invulnerableTime: PLAYER_INVULNERABILITY_TIME,
    minimumPaintCooldown: 0.1,
    usernameMaxLength: 10,
    collectibleSpread: 150,
    initialTurbo: 100,
    maxTurbo: 100,
    turboDecreaseSpeed: 0.3,
    turboIncreaseSpeed: 0.2,
    defaultShipType: 0,
    maxShipLevel: 2,
    initialHealth: 100,
    damage: 40,
    healthPackId: 15,
    spawnPoints: [
      {
        // Top Left
        x: LEVEL_WIDTH / 8,
        y: LEVEL_HEIGHT / 8,
        angle: 45
      },
      {
        // Top Right
        x: LEVEL_WIDTH - LEVEL_WIDTH / 8,
        y: LEVEL_HEIGHT / 8,
        angle: 135
      },
      {
        // Bottom left
        x: LEVEL_WIDTH / 8,
        y: LEVEL_HEIGHT - LEVEL_HEIGHT / 8,
        angle: 315
      },
      {
        // Bottom right
        x: LEVEL_WIDTH - LEVEL_WIDTH / 8,
        y: LEVEL_HEIGHT - LEVEL_HEIGHT / 8,
        angle: 225
      }
    ]
  },
  shield: {
    width: SHIELD_SIZE,
    height: SHIELD_SIZE,
    effectRadius: SHIELD_EFFECT_RADIUS,
    visualEffectRadius: SHIELD_VISUAL_EFFECT_RADIUS,
    shieldThreshold: SHIELD_THRESHOLD
  },
  drone: {
    speed: DRONE_SPEED,
    width: DRONE_SIZE,
    height: DRONE_SIZE,
    turboSpeed: DRONE_TURBO_SPEED,
    initialPositions: rooms.reduce((drones, room) => {
      return [
        ...drones,
        ...Array.from({ length: TOTAL_DRONES }, () => ({
          ...getRandomPosition(),
          roomName: room.name
        }))
      ];
    }, []),
    fireCooldown: DRONE_FIRE_COOLDOWN
  },
  chat: {
    width: CHAT_WIDTH,
    maxMessageLength: 40
  },
  network: {
    maxLength: 250
  },
  collectible: {
    width: 32,
    height: 32,
    maxAmountOnMap: 10,
    spawnQuantumSeconds: 7
  },
  inventory: {
    availableSlots: 9,
    availableShips: 3
  },
  teams,
  fireTypes,
  evolution,
  weapons,
  ships,
  userEvolution,
  titles,
  items,
  skillTrees,
  medalCategories,
  medals,
  rooms,
  skills: <Skill[]>skillTrees.reduce(
    (prev, st) => prev.concat(...st.skills),
    <Skill[]>[]
  ),
  renderer: {
    paintAmount: 6
  },
  ranking: {
    rankingMax: RANKING_MAX
  },
  auth: {
    usernameMinLength: 4,
    usernameMaxLength: 30,
    passwordMinLength: 6,
    passwordMaxLength: 24,
    facebookIdLength: 24,
    usernameRegex: /^[a-zA-Z0-9_]+$/,
    emailRegex: /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
  }
};

export interface CraftableIngredient {
  any?: number[];
  image?: string;
  name?: string;
  exact?: number;
  type: CraftableIngredientType;
}

function getRandomPosition() {
  return {
    x: getRandomPositionWithMargins(LEVEL_WIDTH, CELL_SIZE * 2),
    y: getRandomPositionWithMargins(LEVEL_HEIGHT, CELL_SIZE * 2)
  };

  function getRandomPositionWithMargins(n: number, margins: number) {
    n = n - margins * 2;
    return n * Math.random() + margins;
  }
}
