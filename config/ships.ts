import { CraftableIngredient } from "../game-config";
import { CraftableType, CraftableIngredientType } from "../src/shared/enums";

export interface Ship {
  id: number;
  image: string;
  name: string;
  speed: number;
  rotationSpeed: number;
  acceleratedSpeed: number;
  brakeSpeed: number;
  pngImage: string;
  sprites: {
    default: string;
    accelerating: string;
    invulnerable: string;
  };
  minLevel: number;
  description: string;
  crafting: {
    available: boolean;
    craftableId: number;
    craftableType: CraftableType;
    readableTime: string;
    time: number;
    items: any[];
  };
}

export default [
  {
    id: 0,
    name: "Tomcat",
    speed: 0.1,
    rotationSpeed: 0.1,
    acceleratedSpeed: 0.2,
    brakeSpeed: 0.05,
    image: "/assets/img/ships/tomcat.svg",
    pngImage: "/assets/img/ships/tomcat.png",
    sprites: {
      default: "/assets/img/ships/tomcat.svg",
      accelerating: "/assets/img/ships/tomcat-acc.svg",
      invulnerable: "/assets/img/ships/tomcat-inv.svg"
    },
    minLevel: 0,
    description: "The most balanced ship.",
    crafting: {
      available: false,
      craftableId: 1,
      craftableType: CraftableType.SHIP,
      readableTime: "10 seconds",
      time: 10000,
      items: <CraftableIngredient[]>[
        {
          any: [0, 1, 2],
          image: "/assets/img/engine-slot.svg",
          name: "Engine",
          type: CraftableIngredientType.ENGINE
        },
        {
          any: [3, 4, 5],
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo",
          type: CraftableIngredientType.TURBO
        },
        {
          any: [6, 7, 8],
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank",
          type: CraftableIngredientType.TANK
        },
        {
          any: [9, 10, 11, 12],
          image: "/assets/img/fuselage-slot.svg",
          name: "Left Wing",
          type: CraftableIngredientType.LEFT_WING
        },
        {
          any: [9, 10, 11, 12],
          image: "/assets/img/fuselage-slot.svg",
          name: "Right Wing",
          type: CraftableIngredientType.RIGHT_WING
        }
      ]
    }
  },
  {
    id: 1,
    name: "Barracuda",
    speed: 0.08,
    rotationSpeed: 0.1,
    acceleratedSpeed: 0.23,
    brakeSpeed: 0.04,
    image: "/assets/img/ships/barracuda.svg",
    pngImage: "/assets/img/ships/barracuda.png",
    sprites: {
      default: "/assets/img/ships/barracuda.svg",
      accelerating: "/assets/img/ships/barracuda-acc.svg",
      invulnerable: "/assets/img/ships/barracuda-inv.svg"
    },
    minLevel: 0,
    description: "Accelerates faster, but moves normally slower.",
    crafting: {
      available: true,
      craftableId: 2,
      craftableType: CraftableType.SHIP,
      readableTime: "5 minutes",
      time: 300000,
      items: <CraftableIngredient[]>[
        {
          any: [0, 1, 2],
          image: "/assets/img/engine-slot.svg",
          name: "Engine",
          type: CraftableIngredientType.ENGINE
        },
        {
          any: [3, 4, 5],
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo",
          type: CraftableIngredientType.TURBO
        },
        {
          any: [6, 7, 8],
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 10,
          type: CraftableIngredientType.LEFT_WING,
          name: "Steel",
          image: "/assets/img/fuselage-slot.svg"
        },
        {
          exact: 11,
          type: CraftableIngredientType.RIGHT_WING,
          name: "Titanium",
          image: "/assets/img/fuselage-slot.svg"
        }
      ]
    }
  },
  {
    id: 2,
    name: "Typhoon",
    speed: 0.105,
    rotationSpeed: 0.12,
    acceleratedSpeed: 0.195,
    brakeSpeed: 0,
    image: "/assets/img/ships/typhoon.svg",
    pngImage: "/assets/img/ships/typhoon.png",
    sprites: {
      default: "/assets/img/ships/typhoon.svg",
      accelerating: "/assets/img/ships/typhoon-acc.svg",
      invulnerable: "/assets/img/ships/typhoon-inv.svg"
    },
    minLevel: 4,
    description: "Stops mid air when braking.",
    crafting: {
      available: true,
      craftableId: 3,
      craftableType: CraftableType.SHIP,
      readableTime: "5 minutes",
      time: 300000,
      items: <CraftableIngredient[]>[
        {
          any: [0, 1, 2],
          image: "/assets/img/engine-slot.svg",
          name: "Engine",
          type: CraftableIngredientType.ENGINE
        },
        {
          any: [3, 4, 5],
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo",
          type: CraftableIngredientType.TURBO
        },
        {
          any: [6, 7, 8],
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 9,
          type: CraftableIngredientType.LEFT_WING,
          image: "/assets/img/fuselage-slot.svg",
          name: "Aluminum"
        },
        {
          exact: 12,
          type: CraftableIngredientType.RIGHT_WING,
          image: "/assets/img/fuselage-slot.svg",
          name: "Carbon C."
        }
      ]
    }
  },
  {
    id: 3,
    name: "Wildcat",
    speed: 0.1,
    rotationSpeed: 0.12,
    acceleratedSpeed: 0.2,
    brakeSpeed: 0.05,
    image: "/assets/img/ships/wildcat.svg",
    pngImage: "/assets/img/ships/wildcat.png",
    sprites: {
      default: "/assets/img/ships/wildcat.svg",
      accelerating: "/assets/img/ships/wildcat-acc.svg",
      invulnerable: "/assets/img/ships/wildcat-inv.svg"
    },
    minLevel: 4,
    description: "",
    crafting: {
      available: true,
      craftableId: 7,
      craftableType: CraftableType.SHIP,
      readableTime: "5 minutes",
      time: 300000,
      items: <CraftableIngredient[]>[
        {
          any: [0, 1, 2],
          image: "/assets/img/engine-slot.svg",
          name: "Engine",
          type: CraftableIngredientType.ENGINE
        },
        {
          any: [3, 4, 5],
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo",
          type: CraftableIngredientType.TURBO
        },
        {
          any: [6, 7, 8],
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 9,
          type: CraftableIngredientType.LEFT_WING,
          image: "/assets/img/fuselage-slot.svg",
          name: "Aluminum"
        },
        {
          exact: 10,
          type: CraftableIngredientType.RIGHT_WING,
          image: "/assets/img/fuselage-slot.svg",
          name: "Steel"
        }
      ]
    }
  },
  {
    id: 4,
    name: "Reaper",
    speed: 0.09,
    rotationSpeed: 0.09,
    acceleratedSpeed: 0.23,
    brakeSpeed: 0.06,
    image: "/assets/img/ships/reaper.svg",
    pngImage: "/assets/img/ships/reaper.png",
    sprites: {
      default: "/assets/img/ships/reaper.svg",
      accelerating: "/assets/img/ships/reaper-acc.svg",
      invulnerable: "/assets/img/ships/reaper-inv.svg"
    },
    minLevel: 4,
    description: "",
    crafting: {
      available: true,
      craftableId: 8,
      craftableType: CraftableType.SHIP,
      readableTime: "30 minutes",
      time: 1800000,
      items: <CraftableIngredient[]>[
        {
          any: [1, 2],
          image: "/assets/img/engine-slot.svg",
          name: "Engine II+",
          type: CraftableIngredientType.ENGINE
        },
        {
          any: [4, 5],
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo II+",
          type: CraftableIngredientType.TURBO
        },
        {
          any: [7, 8],
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank II+",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 9,
          type: CraftableIngredientType.LEFT_WING,
          image: "/assets/img/fuselage-slot.svg",
          name: "Aluminum"
        },
        {
          exact: 11,
          type: CraftableIngredientType.RIGHT_WING,
          image: "/assets/img/fuselage-slot.svg",
          name: "Titanium"
        }
      ]
    }
  },
  {
    id: 5,
    name: "Eagle",
    speed: 0.1,
    rotationSpeed: 0.15,
    acceleratedSpeed: 0.21,
    brakeSpeed: 0.04,
    image: "/assets/img/ships/eagle.svg",
    pngImage: "/assets/img/ships/eagle.png",
    sprites: {
      default: "/assets/img/ships/eagle.svg",
      accelerating: "/assets/img/ships/eagle-acc.svg",
      invulnerable: "/assets/img/ships/eagle-inv.svg"
    },
    minLevel: 4,
    description: "",
    crafting: {
      available: true,
      craftableId: 9,
      craftableType: CraftableType.SHIP,
      readableTime: "30 minutes",
      time: 1800000,
      items: <CraftableIngredient[]>[
        {
          any: [1, 2],
          image: "/assets/img/engine-slot.svg",
          name: "Engine II+",
          type: CraftableIngredientType.ENGINE
        },
        {
          any: [4, 5],
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo II+",
          type: CraftableIngredientType.TURBO
        },
        {
          any: [7, 8],
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank II+",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 10,
          type: CraftableIngredientType.LEFT_WING,
          image: "/assets/img/fuselage-slot.svg",
          name: "Steel"
        },
        {
          exact: 12,
          type: CraftableIngredientType.RIGHT_WING,
          image: "/assets/img/fuselage-slot.svg",
          name: "Carbon C."
        }
      ]
    }
  },
  {
    id: 6,
    name: "Corsair",
    speed: 0.115,
    rotationSpeed: 0.14,
    acceleratedSpeed: 0.2,
    brakeSpeed: 0.095,
    image: "/assets/img/ships/corsair.svg",
    pngImage: "/assets/img/ships/corsair.png",
    sprites: {
      default: "/assets/img/ships/corsair.svg",
      accelerating: "/assets/img/ships/corsair-acc.svg",
      invulnerable: "/assets/img/ships/corsair-inv.svg"
    },
    minLevel: 4,
    description: "",
    crafting: {
      available: true,
      craftableId: 10,
      craftableType: CraftableType.SHIP,
      readableTime: "30 minutes",
      time: 1800000,
      items: <CraftableIngredient[]>[
        {
          any: [1, 2],
          image: "/assets/img/engine-slot.svg",
          name: "Engine II+",
          type: CraftableIngredientType.ENGINE
        },
        {
          any: [4, 5],
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo II+",
          type: CraftableIngredientType.TURBO
        },
        {
          any: [7, 8],
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank II+",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 11,
          type: CraftableIngredientType.LEFT_WING,
          image: "/assets/img/fuselage-slot.svg",
          name: "Titanium"
        },
        {
          exact: 12,
          type: CraftableIngredientType.RIGHT_WING,
          image: "/assets/img/fuselage-slot.svg",
          name: "Carbon C."
        }
      ]
    }
  },
  {
    id: 7,
    name: "Spooky Typhoon",
    speed: 0.105,
    rotationSpeed: 0.12,
    acceleratedSpeed: 0.195,
    brakeSpeed: 0,
    image: "/assets/img/ships/typhoon-halloween.svg",
    pngImage: "/assets/img/ships/typhoon.png",
    sprites: {
      default: "/assets/img/ships/typhoon-halloween.svg",
      accelerating: "/assets/img/ships/typhoon-acc-halloween.svg",
      invulnerable: "/assets/img/ships/typhoon-inv-halloween.svg"
    },
    minLevel: 4,
    description: "Stops mid air when braking.",
    crafting: {
      available: false,
      craftableId: 11,
      craftableType: CraftableType.SHIP,
      readableTime: "1 hour",
      time: 3600000,
      items: <CraftableIngredient[]>[
        {
          any: [0, 1, 2],
          image: "/assets/img/engine-slot.svg",
          name: "Engine",
          type: CraftableIngredientType.ENGINE
        },
        {
          any: [3, 4, 5],
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo",
          type: CraftableIngredientType.TURBO
        },
        {
          any: [6, 7, 8],
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 13,
          type: CraftableIngredientType.LEFT_WING,
          image: "/assets/img/lollipop-slot.svg",
          name: "Lollipop"
        },
        {
          exact: 14,
          type: CraftableIngredientType.RIGHT_WING,
          image: "/assets/img/gumball-slot.svg",
          name: "Gumball"
        }
      ]
    }
  },
  {
    id: 8,
    name: "Spooky Reaper",
    speed: 0.09,
    rotationSpeed: 0.09,
    acceleratedSpeed: 0.23,
    brakeSpeed: 0.06,
    image: "/assets/img/ships/reaper-halloween.svg",
    pngImage: "/assets/img/ships/reaper.png",
    sprites: {
      default: "/assets/img/ships/reaper-halloween.svg",
      accelerating: "/assets/img/ships/reaper-acc-halloween.svg",
      invulnerable: "/assets/img/ships/reaper-inv-halloween.svg"
    },
    minLevel: 4,
    description: "",
    crafting: {
      available: false,
      craftableId: 12,
      craftableType: CraftableType.SHIP,
      readableTime: "1 hour",
      time: 3600000,
      items: <CraftableIngredient[]>[
        {
          any: [1, 2],
          image: "/assets/img/engine-slot.svg",
          name: "Engine II+",
          type: CraftableIngredientType.ENGINE
        },
        {
          any: [4, 5],
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo II+",
          type: CraftableIngredientType.TURBO
        },
        {
          any: [7, 8],
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank II+",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 13,
          type: CraftableIngredientType.LEFT_WING,
          image: "/assets/img/lollipop-slot.svg",
          name: "Lollipop"
        },
        {
          exact: 14,
          type: CraftableIngredientType.RIGHT_WING,
          image: "/assets/img/gumball-slot.svg",
          name: "Gumball"
        }
      ]
    }
  },
  {
    id: 9,
    name: "Spooky Corsair",
    speed: 0.115,
    rotationSpeed: 0.14,
    acceleratedSpeed: 0.2,
    brakeSpeed: 0.095,
    image: "/assets/img/ships/corsair-halloween.svg",
    pngImage: "/assets/img/ships/corsair.png",
    sprites: {
      default: "/assets/img/ships/corsair-halloween.svg",
      accelerating: "/assets/img/ships/corsair-acc-halloween.svg",
      invulnerable: "/assets/img/ships/corsair-inv-halloween.svg"
    },
    minLevel: 4,
    description: "",
    crafting: {
      available: false,
      craftableId: 13,
      craftableType: CraftableType.SHIP,
      readableTime: "1 hour",
      time: 3600000,
      items: <CraftableIngredient[]>[
        {
          any: [1, 2],
          image: "/assets/img/engine-slot.svg",
          name: "Engine II+",
          type: CraftableIngredientType.ENGINE
        },
        {
          any: [4, 5],
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo II+",
          type: CraftableIngredientType.TURBO
        },
        {
          any: [7, 8],
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank II+",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 13,
          type: CraftableIngredientType.LEFT_WING,
          image: "/assets/img/lollipop-slot.svg",
          name: "Lollipop"
        },
        {
          exact: 14,
          type: CraftableIngredientType.RIGHT_WING,
          image: "/assets/img/gumball-slot.svg",
          name: "Gumball"
        }
      ]
    }
  },
  {
    id: 10,
    name: "Wasp",
    speed: 0.111,
    rotationSpeed: 0.12,
    acceleratedSpeed: 0.205,
    brakeSpeed: 0,
    image: "/assets/img/ships/wasp.svg",
    pngImage: "/assets/img/ships/wasp.png",
    sprites: {
      default: "/assets/img/ships/wasp.svg",
      accelerating: "/assets/img/ships/wasp-acc.svg",
      invulnerable: "/assets/img/ships/wasp-inv.svg"
    },
    minLevel: 0,
    description: "Moves very fast, but can also stop mid-air.",
    crafting: {
      available: false,
      craftableId: 14,
      craftableType: CraftableType.SHIP,
      readableTime: "6 hours",
      time: 21600000,
      items: <CraftableIngredient[]>[
        {
          exact: 2,
          image: "/assets/img/engine-slot.svg",
          name: "Engine III",
          type: CraftableIngredientType.ENGINE
        },
        {
          exact: 5,
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo III",
          type: CraftableIngredientType.TURBO
        },
        {
          exact: 8,
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank III",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 9,
          image: "/assets/img/fuselage-slot.svg",
          name: "Aluminum",
          type: CraftableIngredientType.LEFT_WING
        },
        {
          exact: 12,
          image: "/assets/img/fuselage-slot.svg",
          name: "Carbon C.",
          type: CraftableIngredientType.RIGHT_WING
        }
      ]
    }
  },
  {
    id: 11,
    name: "Crawler",
    speed: 0.117,
    rotationSpeed: 0.116,
    acceleratedSpeed: 0.208,
    brakeSpeed: 0.05,
    image: "/assets/img/ships/crawler.svg",
    pngImage: "/assets/img/ships/crawler.png",
    sprites: {
      default: "/assets/img/ships/crawler.svg",
      accelerating: "/assets/img/ships/crawler-acc.svg",
      invulnerable: "/assets/img/ships/crawler-inv.svg"
    },
    minLevel: 0,
    description: "A balanced ship that can move fast and controls very well.",
    crafting: {
      available: true,
      craftableId: 15,
      craftableType: CraftableType.SHIP,
      readableTime: "6 hours",
      time: 21600000,
      items: <CraftableIngredient[]>[
        {
          exact: 2,
          image: "/assets/img/engine-slot.svg",
          name: "Engine III",
          type: CraftableIngredientType.ENGINE
        },
        {
          exact: 5,
          image: "/assets/img/turbo-slot.svg",
          name: "Turbo III",
          type: CraftableIngredientType.TURBO
        },
        {
          exact: 8,
          image: "/assets/img/tank-slot.svg",
          name: "Fuel Tank III",
          type: CraftableIngredientType.TANK
        },
        {
          exact: 9,
          image: "/assets/img/fuselage-slot.svg",
          name: "Aluminum",
          type: CraftableIngredientType.LEFT_WING
        },
        {
          exact: 10,
          image: "/assets/img/fuselage-slot.svg",
          name: "Steel",
          type: CraftableIngredientType.RIGHT_WING
        }
      ]
    }
  }
] as Ship[];
