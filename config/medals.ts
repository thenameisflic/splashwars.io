export interface Medal {
  id: number;
  name: string;
  description: string;
  medalCategoryId: number;
  image: string;
  titleId?: number;
}

export default <Medal[]>[
  {
    id: 1,
    name: "Before Burner",
    description: "Create an account.",
    medalCategoryId: 1,
    image: "/assets/img/bronze-medal.svg"
  },
  {
    id: 2,
    name: "I Ship It",
    description: "Build your first ship.",
    medalCategoryId: 1,
    image: "/assets/img/bronze-medal.svg"
  },
  {
    id: 3,
    name: "Jack of a Trade",
    description: "Unlock your first skill.",
    medalCategoryId: 1,
    image: "/assets/img/bronze-medal.svg"
  },
  {
    id: 4,
    name: "Airman",
    description: "Reach Level 5.",
    medalCategoryId: 1,
    image: "/assets/img/bronze-medal.svg",
    titleId: 2
  },
  {
    id: 5,
    name: "Lieutenant",
    description: "Reach Level 10.",
    medalCategoryId: 1,
    image: "/assets/img/bronze-medal.svg",
    titleId: 3
  },
  {
    id: 6,
    name: "I Am Become Paint",
    description: "Destroy 15 enemies in the same round.",
    medalCategoryId: 2,
    image: "/assets/img/silver-medal.svg",
    titleId: 4
  },
  {
    id: 7,
    name: "All Your Arena",
    description: "Paint 40% of the map.",
    medalCategoryId: 2,
    image: "/assets/img/silver-medal.svg"
  },
  {
    id: 8,
    name: "Not a Fighter",
    description: "Paint 50% of the map without hitting anyone.",
    medalCategoryId: 2,
    image: "/assets/img/silver-medal.svg",
    titleId: 6
  },
  {
    id: 9,
    name: "Are Belong to Us",
    description: "Paint 60% of the map.",
    medalCategoryId: 2,
    image: "/assets/img/silver-medal.svg",
    titleId: 5
  },
  {
    id: 10,
    name: "V-Type",
    description: "Control 5 drones at the same time.",
    medalCategoryId: 2,
    image: "/assets/img/silver-medal.svg"
  },
  {
    id: 11,
    name: "Bullet Hell",
    description: "Reach Lv. 4 with the Saker.",
    medalCategoryId: 3,
    image: "/assets/img/golden-medal.svg",
    titleId: 7
  },
  {
    id: 12,
    name: "Bombership",
    description: "Reach Lv. 4 with the Howitzer.",
    medalCategoryId: 3,
    image: "/assets/img/golden-medal.svg",
    titleId: 8
  },
  {
    id: 13,
    name: "Arrow Flash",
    description: "Reach Lv. 4 with the Falconet.",
    medalCategoryId: 3,
    image: "/assets/img/golden-medal.svg",
    titleId: 9
  },
  {
    id: 14,
    name: "Full Moon",
    description: "Reach Lv. 4 with the Crescent.",
    medalCategoryId: 3,
    image: "/assets/img/golden-medal.svg",
    titleId: 10
  },
  {
    id: 15,
    name: "Master of One",
    description: "Unlock all skills in any class.",
    medalCategoryId: 3,
    image: "/assets/img/golden-medal.svg"
  }
];
