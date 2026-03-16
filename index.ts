require("dotenv").config();
const Raven = require("raven");
if (process.env.SENTRY_DSN) Raven.config(process.env.SENTRY_DSN).install();
else console.log("No SENTRY_DSN variable: Sentry is disabled.");
import * as path from "path";
import * as express from "express";
import * as pinoLogger from "pino";
import * as fs from "fs";
import * as https from "https";
import fetch from "node-fetch";
const pino = pinoLogger();
import * as i18n from "i18n";
import * as moment from "moment";
import * as jwt from "jsonwebtoken";
import * as bcrypt from "bcrypt";
import JobQueue from "./src/server/jobs/queue";
import { Game } from "./src/server/components";
import { GameConfig } from "./game-config";
import { SkillTree, Skill } from "./config/skill-trees";
import { GameUpdates } from "./game-updates";
import swal from "sweetalert2";
import {
  UserStore,
  PlaySectionStore,
  ShipStore,
  UINotificationStore,
  PostStore,
  SurveyAnswerStore,
  ClaimedRewardStore,
  GameStores,
  ExperimentStore,
  SessionStore,
  ArenaStore
} from "./src/server/stores";
import { getMissingIngredients } from "./src/server/utils";
import { checkStatus } from "./src/shared/utils";
import {
  CraftableStatus,
  CraftableType,
  ApiGarageError,
  ApiInventoryError,
  ApiPostError,
  CraftingError,
  UiNotificationStatus,
  UiNotificationComponent,
  ApiUiNotificationError,
  ApiAccountError,
  ApiCampaignError
} from "./src/shared/enums";
import jobSetup from "./src/server/jobs";
import * as Events from "./src/server/server-events";
import { Server } from "http";
import { UserRequest } from "./src/shared/entities";
const bodyParser = require("body-parser");
const passport = require("passport");
const app = express();

// Load our database

const queue = new JobQueue();
const stores: GameStores = {
  playSections: new PlaySectionStore(),
  users: new UserStore(),
  ships: new ShipStore(),
  uiNotifications: new UINotificationStore(),
  posts: new PostStore(),
  surveyAnswers: new SurveyAnswerStore(),
  claimedRewards: new ClaimedRewardStore(),
  experiments: new ExperimentStore(),
  sessions: new SessionStore(),
  arenas: new ArenaStore()
};

const setupPromises = [
  stores.playSections.onLoaded(),
  stores.users.onLoaded(),
  stores.ships.onLoaded(),
  stores.uiNotifications.onLoaded(),
  queue.onReadyPromise
];

Promise.all(setupPromises).then(() => {
  // Start job processing tasks
  jobSetup(queue, stores);
});

if (process.env.SENTRY_DSN) app.use(Raven.requestHandler());
app.get("/posts/:postId", (req, res) =>
  res.sendFile(path.join(__dirname, "./www/posts/index.html"))
);
app.use(express.static("www", { extensions: ["html"] }));
app.use(bodyParser.json());
app.use(passport.initialize());
app.get("/privacy", (req, res) =>
  res.sendFile(path.join(__dirname, "./www/privacy-policy.html"))
);
app.get("/room/:roomName", (req, res) =>
  res.sendFile(path.join(__dirname, "www/index.html"))
);

process.on("unhandledRejection", r => console.log(r));

// Server setup
const onServerListening = () =>
  pino.info(
    `Express server listening on port ${process.env.EXPRESS_SERVER_PORT}`
  );
const server = <Server>app.listen(
  process.env.EXPRESS_SERVER_PORT,
  onServerListening
);

// Game start
const game = new Game(server, stores);

app.get("/api/play-section/:playSectionId", (req, res) => {
  stores.playSections
    .findOne({ _id: req.params.playSectionId })
    .then(doc => {
      if (!doc) return res.sendStatus(404);
      stores.users
        .findOne({ _id: doc.userId })
        .then(async user => {
          const response = {
            ...doc,
            user: {
              ...user,
              arena: {
                totalVictories: (await stores.arenas.findAll({
                  winners: user._id
                })).length
              }
            }
          };
          return res.json(response);
        })
        .catch(err => {
          pino.error(err);
          return res.sendStatus(500);
        });
    })
    .catch(err => {
      pino.error(err);
      return res.sendStatus(500);
    });
});

app.get("/api/ui-notifications", (req, res) => {
  const userId = req.query.userId;
  stores.uiNotifications
    .findAll({ userId: userId, status: UiNotificationStatus.UNREAD })
    .then(docs => {
      return res.json(docs);
    })
    .catch(err => {
      pino.error(err);
      return res.status(500).json({
        error: ApiUiNotificationError.UNKNOWN_ERROR,
        message: "An unknown error ocurred. Please, try again later."
      });
    });
});

app.post("/api/ui-notifications", (req, res) => {
  const userId = req.body.userId;
  const notifications = req.body.notifications;
  stores.uiNotifications
    .updateAll(
      {
        userId,
        _id: { $in: notifications },
        status: UiNotificationStatus.UNREAD
      },
      {
        $set: {
          status: UiNotificationStatus.READ
        }
      }
    )
    .then(updated => {
      return res.json({
        total: updated
      });
    })
    .catch(err => {
      pino.error(err);
      return res.status(500).json({
        error: ApiUiNotificationError.UNKNOWN_ERROR,
        message: "An unknown error occurred. Please, try again later."
      });
    });
});

// TODO: check if user owns these ships before returning them
app.get("/api/ships", (req, res) => {
  const shipIds = req.query.ships || [];
  if (shipIds.length > 0) {
    stores.ships
      .findAll({ _id: { $in: req.query.ships } })
      .then(ships => res.json(ships))
      .catch(err => {
        pino.error(err);
        return res.status(500).json({
          error: ApiGarageError.UNKNOWN_ERROR,
          message: "An unknown error occurred. Please, try again later."
        });
      });
  } else {
    return res.json([]);
  }
});

app.post(
  "/api/account/skills/unlock",
  passport.authenticate(["bearer", "anonymous"], { session: false }),
  (req: UserRequest, res) => {
    const tokenUser = req.user;
    const userId = req.query.userId;
    stores.users
      .findOne({ _id: userId })
      .then(user => {
        if (
          user.auth &&
          ((tokenUser && tokenUser._id !== user._id) || !tokenUser)
        ) {
          return res.status(401).json({
            message: "You are not authorized to procceed."
          });
        }
        const skillId = parseInt(req.body.skillId, 10);

        const skill = GameConfig.skills.find(skill => skill.id === skillId);
        const summerData = {
          goldenTickets: user.summer ? user.summer.goldenTickets : 0
        };
        const userSkills = user.skills || [];

        const previousLevel =
          skill.level > 0
            ? GameConfig.skillTrees.find(st => st.id === skill.treeId).skills[
                skill.level - 1
              ]
            : null;
        let isAvailable = true;
        if (previousLevel) {
          for (let i = 0; i < previousLevel.length; i++) {
            const previousSkill = previousLevel[i];
            if (!userSkills.find(s => String(s) === String(previousSkill.id)))
              isAvailable = false;
          }
        }

        // The skill must exist
        if (skill) {
          // The user must have enough golden tickets
          if (summerData.goldenTickets >= skill.unlockCost) {
            // The user must have this skill available to him
            if (isAvailable) {
              pino.info(
                `User ${user._id} unlocked skill ${JSON.stringify(skill)}`
              );
              const userSkills = (user.skills || []).concat(skillId);
              stores.users
                .updateOne(
                  { _id: userId },
                  {
                    $set: {
                      "summer.goldenTickets":
                        summerData.goldenTickets - skill.unlockCost,
                      skills: userSkills
                    }
                  }
                )
                .then(() => {
                  GameConfig.skillTrees.forEach(st => {
                    if (
                      (<Skill[]>[])
                        .concat(...st.skills)
                        .map(s => s.id)
                        .every(id => userSkills.indexOf(id) >= 0)
                    )
                      game.fire(<Events.AddMedal>{
                        type: Events.ADD_MEDAL,
                        userId,
                        medalId: 15
                      });
                  });
                  return res.json(userSkills);
                })
                .catch(err => {
                  pino.error(err);
                  return res.status(500).json({
                    error: ApiGarageError.UNKNOWN_ERROR,
                    message:
                      "An unknown error occurred while unlocking that skill. Your tickets weren't spent."
                  });
                });
            } else {
              return res.status(403).json({
                error: ApiGarageError.SKILL_NOT_AVAILABLE,
                message: "This skill is not available to you yet."
              });
            }
          } else {
            return res.status(403).json({
              error: ApiGarageError.NOT_ENOUGH_GOLDEN_TICKETS,
              message: `You don't have enough golden tickets to unlock that skill. You need ${
                skill.unlockCost
              }, but you only have ${summerData.goldenTickets || 0}.`
            });
          }
        } else {
          return res.status(403).json({
            error: ApiGarageError.INVALID_SKILLS,
            message: "The skill you passed does not exist."
          });
        }
      })
      .catch(err => {
        pino.error(err);
        return res.json({
          error: ApiGarageError.UNKNOWN_ERROR,
          message:
            "An unknown error occurred while unlocking that skill. Your tickets weren't spent."
        });
      });
  }
);

app.post(
  "/api/garage/:shipId/apply",
  passport.authenticate(["bearer", "anonymous"], { session: false }),
  (req: UserRequest, res) => {
    const tokenUser = req.user;
    const userId = req.query.userId;
    const shipId = req.params.shipId;
    const skillId = req.body.skillId;

    stores.users
      .findOne({ _id: userId })
      .then(user => {
        if (
          user.auth &&
          ((tokenUser && tokenUser._id !== user._id) || !tokenUser)
        ) {
          return res.status(401).json({
            message: "You are not authorized to procceed."
          });
        }
        stores.ships
          .findOne({ _id: shipId })
          .then(ship => {
            const userShips = user.ships || [];
            const userSkills = user.skills || [];
            const shipSkills = ship.skills || [];
            const summerData = { tickets: 0, ...user.summer };
            const userOwnsShip = Boolean(userShips.find(s => s === ship._id));
            const skill = GameConfig.skills.find(
              s => String(s.id) === String(skillId)
            );
            const userUnlockedSkill =
              skill &&
              Boolean(userSkills.find(s => String(s) === String(skillId)));
            const userHasEnoughTickets = summerData.tickets >= skill.applyCost;
            const userAlreadyAppliedSkill = Boolean(
              shipSkills.find(s => String(s) === String(skillId))
            );
            if (userOwnsShip) {
              if (userUnlockedSkill) {
                if (userHasEnoughTickets) {
                  if (!userAlreadyAppliedSkill) {
                    // Retrieve level of this skill
                    let levelIdx = -1;
                    GameConfig.skillTrees.forEach(st => {
                      st.skills.forEach((lvl, lvlIdx) => {
                        lvl.forEach(s => {
                          if (s.id === skill.id) {
                            levelIdx = lvlIdx;
                          }
                        });
                      });
                    });

                    // enable the skill
                    const shipEnabledSkills =
                      ship.enabledSkills ||
                      new Array(GameConfig.tank.maxShipLevel + 1).fill(null);
                    shipEnabledSkills[levelIdx] = skill.id;

                    // apply the skill and save
                    stores.ships
                      .updateOne(
                        { _id: shipId },
                        {
                          $set: {
                            skills: [...shipSkills, skill.id],
                            enabledSkills: shipEnabledSkills
                          }
                        },
                        { returnUpdatedDocs: true }
                      )
                      .then(ship => {
                        summerData.tickets -= skill.applyCost;
                        stores.users
                          .updateOne(
                            { _id: userId },
                            {
                              $set: {
                                summer: summerData
                              }
                            }
                          )
                          .then(resp => {
                            game.fire(<Events.AddMedal>{
                              type: Events.ADD_MEDAL,
                              userId,
                              medalId: 3
                            });
                            res.json({
                              skills: ship.skills,
                              enabledSkills: shipEnabledSkills
                            });
                          });
                      })
                      .catch(err => {
                        pino.error(err);
                        return res.status(500).json({
                          error: ApiGarageError.UNKNOWN_ERROR,
                          message:
                            "An unknown error occured. Please, try again later."
                        });
                      });
                  } else {
                    return res.status(403).json({
                      error: ApiGarageError.SKILL_ALREADY_APPLIED,
                      message: "You already applied this skill."
                    });
                  }
                } else {
                  return res.status(403).json({
                    error: ApiGarageError.NOT_ENOUGH_TICKETS,
                    message:
                      "You don't have enough tickets to apply this skill."
                  });
                }
              } else {
                return res.status(403).json({
                  error: ApiGarageError.INVALID_SKILLS,
                  message: "You don't have this skill unlocked."
                });
              }
            } else {
              return res.status(403).json({
                error: ApiGarageError.UNAUTHORIZED,
                message: "You are not authorized to update this ship."
              });
            }
          })
          .catch(err => {
            pino.error(err);
            return res.status(500).json({
              error: ApiGarageError.UNKNOWN_ERROR,
              message: "An unknown error occurred. Please, try again later."
            });
          });
      })
      .catch(err => {
        pino.error(err);
        return res.status(500).json({
          error: ApiGarageError.UNKNOWN_ERROR,
          message: "An unknown error occurred. Please, try again later."
        });
      });
  }
);

app.post(
  "/api/garage/:shipId/skills",
  passport.authenticate(["bearer", "anonymous"], { session: false }),
  (req: UserRequest, res) => {
    const tokenUser = req.user;
    const shipId = req.params.shipId;
    const userId = req.query.userId;
    stores.users.findOne({ _id: userId }).then(user => {
      if (
        user.auth &&
        ((tokenUser && tokenUser._id !== user._id) || !tokenUser)
      ) {
        return res.status(401).json({
          message: "You are not authorized to procceed."
        });
      }
      stores.ships.findOne({ _id: shipId }).then(ship => {
        const skills = <number[]>req.body.skills || [];
        // Make sure the user owns this ship
        const userShips = user.ships || [];
        const userSkills = user.skills || [];
        const shipSkills = ship.skills || [];
        const userOwnsShip = Boolean(userShips.find(s => s === shipId));

        if (userOwnsShip) {
          const upd = {
            $set: {
              enabledSkills: <number[]>[]
            }
          };
          for (let i = 0; i < skills.length; i++) {
            const skill = skills[i];
            if (skill) {
              // Retrieve the level that contains the current skill
              let level: Skill[] | null = null;
              let skillTree: SkillTree | null = null;
              let levelIdx: number | null = null;
              let skillObj: Skill | null = null;
              GameConfig.skillTrees.forEach(st => {
                st.skills.forEach((lvl, lvlIdx) => {
                  lvl.forEach(s => {
                    if (String(s.id) === String(skill)) {
                      level = lvl;
                      levelIdx = lvlIdx;
                      skillTree = st;
                      skillObj = s;
                    }
                  });
                });
              });
              if (!skillTree || !level || levelIdx !== i) {
                return res.status(403).json({
                  error: ApiGarageError.INVALID_SKILLS,
                  message: "One or more skills given is invalid."
                });
              }

              // Check if user unlocked that skill
              if (!userSkills.find(s => String(s) === String(skill))) {
                return res.status(403).json({
                  error: ApiGarageError.INVALID_SKILLS,
                  message: `You haven't unlocked that skill yet.`
                });
              }

              // Check if ship has this skill applied
              if (!shipSkills.find(s => String(s) === String(skill))) {
                return res.status(403).json({
                  error: ApiGarageError.INVALID_SKILLS,
                  message: `You haven't applied that skill to this ship yet.`
                });
              }
            }
            upd.$set.enabledSkills.push(skill);
          }
          stores.ships.updateOne({ _id: shipId }, upd).then(ship => {
            return res.json(ship);
          });
        } else {
          return res.status(403).json({
            error: ApiGarageError.UNAUTHORIZED,
            message: "You are not authorized to update this ship."
          });
        }
      });
    });
  }
);

app.get("/api/garage", (req, res) => {
  const userId = req.query.userId;
  stores.users
    .findOne({ _id: userId })
    .then(async user => {
      if (!user) {
        return res.status(403).json({
          error: ApiGarageError.USER_NOT_FOUND,
          message: "The user couldn't be found. Please, log in again."
        });
      }
      const userShips = user.ships || [];

      const dbShips = await stores.ships.findAll({ _id: { $in: userShips } });
      const dbJobs = await queue.jobs({
        name: "CRAFT",
        "data.userId": { $eq: userId },
        nextRunAt: { $ne: null }
      });

      const ships = dbShips.map(s => ({
        ...s,
        status: CraftableStatus.DONE
      }));
      const craftJobs = dbJobs.map(j => {
        return {
          status: CraftableStatus.BUILDING,
          craftableId: j.attrs.data.craftableId,
          createdAt: j.attrs.data.createdAt,
          nextRunAt: j.attrs.nextRunAt,
          timeLeft:
            new Date(j.attrs.nextRunAt.toISOString()).getTime() - Date.now()
        };
      });
      return res.json([...ships, ...craftJobs]);
    })
    .catch(err => {
      pino.error(
        `Unknown error while processing garage requisition ${req.params}`
      );
      pino.error(err);
      return res.status(500).json({
        error: ApiGarageError.UNKNOWN_ERROR,
        message: "An unknown error ocurred. Please, try again later."
      });
    });
});

app.delete("/api/garage", (req, res) => {
  const userId = req.body.userId;
  const shipId = req.body._id;
  const craftableId = req.body.craftableId;
  // Retrieve the user
  stores.users
    .findOne({ _id: userId })
    .then(user => {
      if (!user) {
        return res.status(403).json({
          error: ApiGarageError.USER_NOT_FOUND,
          message: "User not found. Please, try logging in again."
        });
      }
      // Retrieve the craftable to infer its type
      const craftable = GameConfig.ships.find(
        c => String(c.crafting.craftableId) === String(craftableId)
      );
      if (!craftable) {
        return res.status(403).json({
          error: ApiGarageError.UNKNOWN_CRAFTABLE,
          message: "The requested item does not exist!"
        });
      }
      if (craftable.crafting.craftableType === "SHIP") {
        stores.users
          .updateOne({ _id: userId }, { $pull: { ships: shipId } })
          .then(user => {
            return res.sendStatus(200);
          })
          .catch(err => {
            pino.error(err);
            return res.status(500).json({
              error: ApiGarageError.UNKNOWN_ERROR,
              message: "An unknown error ocurred. Please, try again later."
            });
          });
      }
    })
    .catch(err => {
      pino.error(err);
      return res.status(500).json({
        error: ApiGarageError.UNKNOWN_ERROR,
        message: "An unknown error ocurred. Please, try again later."
      });
    });
});

app.get("/api/inventory", (req, res) => {
  const userId = req.query.userId;
  stores.users
    .findOne({ _id: userId })
    .then(user => {
      if (!user) {
        return res.status(403).json({
          error: ApiInventoryError.USER_NOT_FOUND,
          message: "User not found. Please, try logging in again."
        });
      }
      const userCollectibles = user.collectibles || [];
      return res.json(userCollectibles);
    })
    .catch(err => {
      pino.error(err);
      return res.status(500).json({
        error: ApiGarageError.UNKNOWN_ERROR,
        message: "An unknown error ocurred. Please, try again later."
      });
    });
});

app.delete("/api/inventory", (req, res) => {
  const userId = req.body.userId;
  let itemIndex: number = req.body.itemIndex;
  try {
    itemIndex = parseInt(req.body.itemIndex, 10);
    if (itemIndex < 0 || itemIndex >= GameConfig.inventory.availableSlots)
      throw new Error();
  } catch (err) {
    return res.status(403).json({
      error: ApiInventoryError.INVALID_INDEX,
      message: "The given index is not a valid index for an item."
    });
  }
  stores.users
    .findOne({ _id: userId })
    .then(user => {
      if (!user) {
        return res.status(403).json({
          error: ApiInventoryError.USER_NOT_FOUND,
          message: "User not found. Please, try logging in again."
        });
      }

      // Assert the user has the item
      const userCollectibles = user.collectibles || [];
      if (itemIndex >= userCollectibles.length) {
        return res.status(403).json({
          error: ApiInventoryError.MISSING_ITEM,
          message: "You don't have any copy of this item."
        });
      }

      userCollectibles.splice(itemIndex, 1);
      stores.users
        .updateOne(
          { _id: userId },
          { $set: { collectibles: userCollectibles } }
        )
        .then(() => {
          return res.json({ collectibles: userCollectibles });
        });
    })
    .catch(err => {
      pino.error(err);
      return res.status(500).json({
        error: ApiGarageError.UNKNOWN_ERROR,
        message: "An unknown error ocurred. Please, try again later."
      });
    });
});

app.get("/api/post", (req, res) => {
  const query = {
    limit: 10,
    skip: 0,
    ...req.query
  };
  let limit;
  let skip;
  try {
    limit = parseInt(req.query.limit, 10);
    skip = parseInt(req.query.skip, 10);
    if (limit <= 0 || limit >= 25) throw new Error();
    if (skip <= 0) throw new Error();
  } catch (err) {
    return res.status(403).json({
      error: ApiPostError.INVALID_OPTIONS,
      message: "The given limit/offset are not valid."
    });
  }
  stores.posts
    .findAll({}, { limit, skip, sort: { createdAt: -1 } })
    .then(posts => {
      return res.json(posts);
    })
    .catch(err => {
      pino.error(err);
      return res.status(500).json({
        error: ApiPostError.UNKNOWN_ERROR,
        message: "An unknown error occurred. Please, try again later."
      });
    });
});

app.post("/api/craft", (req, res) => {
  const userId = req.body.userId;
  const craftableId = req.body.craftableId;
  // Assert the user exists and that he can craft
  stores.users
    .findOne({ _id: userId })
    .then(user => {
      if (!user)
        return res.status(403).json({
          code: CraftingError.USER_NOT_FOUND,
          message: "The user couldn't be found. Please, log in again."
        });
      const craftables = GameConfig.ships;
      // We check if the craftable is valid
      const craftable = craftables.find(
        c => String(c.crafting.craftableId) === String(craftableId)
      );
      if (!craftable) {
        return res.status(403).json({
          code: CraftingError.INVALID_CRAFTABLE,
          message:
            "The item couldn't be found. Please, refresh the page and try again."
        });
      }
      // We need to check if the user can craft
      if (craftable.crafting.craftableType === CraftableType.SHIP) {
        const userShips = user.ships || [];
        if (userShips.length >= GameConfig.inventory.availableShips) {
          return res.status(403).json({
            code: CraftingError.NO_SHIP_SLOTS_LEFT,
            message:
              "Your garage is full! You need to discard a ship to build a new one."
          });
        }
      }
      const userCollectibles = (user.collectibles || []).map(i => String(i));
      const chosenIngredients = (req.body.ingredients || []).filter(
        c => userCollectibles.indexOf(c) !== -1
      );
      // We check if the user has all the ingredients
      const ingredients = craftable.crafting.items;
      const missingIngredients = getMissingIngredients(
        ingredients,
        chosenIngredients
      );

      if (missingIngredients.length > 0) {
        return res.status(403).json({
          code: CraftingError.MISSING_INGREDIENTS,
          message: "You don't have all needed ingredients to build this item.",
          ingredients: missingIngredients
        });
      }

      // Remove items from user
      chosenIngredients.forEach(chosen => {
        const idx = userCollectibles.findIndex(
          c => String(c) === String(chosen)
        );
        userCollectibles.splice(idx, 1);
      });
      stores.users
        .updateOne(
          { _id: userId },
          { $set: { collectibles: userCollectibles } }
        )
        .then(user => {
          return res.status(200).json(user);
        });

      queue.create(
        "CRAFT",
        {
          userId: userId,
          craftableId: craftableId,
          createdAt: new Date(),
          ingredients: chosenIngredients
        },
        moment()
          .add(craftable.crafting.time, "milliseconds")
          .toDate()
      );
      stores.uiNotifications.insert({
        component: UiNotificationComponent.GARAGE,
        status: UiNotificationStatus.UNREAD,
        userId,
        title: "You have a new ship being built!"
      });
      game.fire(<Events.AddMedal>{
        type: Events.ADD_MEDAL,
        userId,
        medalId: 2
      });
    })
    .catch(err => {
      pino.error(
        `Unknown error while processing crafting requisition ${req.body}`
      );
      pino.error(err);
      return res.status(500).json({
        error: CraftingError.UNKNOWN_ERROR,
        message: "An unknown error ocurred. Please, try again later."
      });
    });
});

app.get(
  "/api/calendar",
  passport.authenticate(["bearer", "anonymous"], { session: false }),
  (req: UserRequest, res) => {
    const tokenUser = req.user;
    const userId = req.query.userId;

    stores.users
      .findOne({ _id: userId })
      .then(user => {
        if (
          user.auth &&
          ((tokenUser && tokenUser._id !== user._id) || !tokenUser)
        ) {
          return res.status(401).json({
            message: "You are not authorized to procceed."
          });
        }
        stores.claimedRewards
          .findAll({
            userId,
            claimedAt: {
              $gt: moment()
                .startOf("month")
                .toDate()
            }
          })
          .then(rewards => {
            return res.json({
              month: moment().get("month"),
              rewards: rewards.map(r => ({ claimedAt: r.claimedAt }))
            });
          });
      })
      .catch(err => {
        pino.error(err);
        return res.status(500).json({
          message: "An unknown error occurred. Please, try again later."
        });
      });
  }
);

app.post(
  "/api/notification-enabled",
  passport.authenticate(["bearer", "anonymous"], { session: false }),
  (req: UserRequest, res) => {
    const tokenUser = req.user;
    const userId = req.query.userId;
    const playerId = req.body.playerId;

    if (!playerId)
      return res.status(400).json({ message: "No playerId given." });

    stores.users
      .findOne({ _id: userId })
      .then(user => {
        if (
          user.auth &&
          ((tokenUser && tokenUser._id !== user._id) || !tokenUser)
        ) {
          return res.status(401).json({
            message: "You are not authorized to procceed."
          });
        }
        // Check if the user really enabled this parameter on the OneSignal dashboard
        fetch(
          `https://onesignal.com/api/v1/players/${playerId}?app_id=${
            process.env.ONESIGNAL_APP_ID
          }`
        )
          .then(checkStatus)
          .then(r => r.json())
          .then(({ tags }) => {
            if (tags.userId === user._id) {
              fetch(
                `https://onesignal.com/api/v1/players/${playerId}?app_id=${
                  process.env.ONESIGNAL_APP_ID
                }`,
                {
                  method: "put",
                  body: JSON.stringify({
                    tags: { dailyRewardTime: new Date().getHours() + ":00" }
                  }),
                  headers: { "Content-Type": "application/json" }
                }
              )
                .then(checkStatus)
                .then(r => r.json())
                .then(console.log)
                .catch(err => pino.error(err));

              if (user.claimedNotificationReward)
                return res.json({
                  message: "Thanks for enabling notifications!"
                });
              const userShips = user.ships || [];
              if (userShips.length === 0) {
                const ships = GameConfig.ships.filter(
                  s => s.id !== GameConfig.tank.defaultShipType
                );
                const rewardShipIdx = Math.floor(Math.random() * ships.length);
                const rewardShip = ships[rewardShipIdx];
                stores.ships
                  .insert({
                    craftableId: rewardShip.crafting.craftableId,
                    ingredients: rewardShip.crafting.items.map(
                      ingredient =>
                        ingredient.any ? ingredient.any[0] : ingredient.exact
                    ),
                    userId: userId
                  })
                  .then(ship => {
                    stores.users
                      .updateOne(
                        {
                          _id: userId
                        },
                        {
                          $push: {
                            ships: ship._id
                          },
                          $set: {
                            claimedNotificationReward: true,
                            notificationSettings: {
                              dailyRewardTime: new Date().getHours() + ":00",
                              garageUpdates: true,
                              gameUpdates: true
                            }
                          }
                        }
                      )
                      .then(user =>
                        res.json({
                          prize: {
                            name: rewardShip.name,
                            image: rewardShip.sprites.default
                          },
                          message: "Thanks for enabling notifications!"
                        })
                      );
                  });
              } else {
                const summerData = { goldenTickets: 0, ...user.summer };
                summerData.goldenTickets++;
                stores.users
                  .updateOne(
                    {
                      _id: userId
                    },
                    {
                      $set: {
                        summer: summerData,
                        claimedNotificationReward: true,
                        notificationSettings: {
                          dailyRewardTime: new Date().getHours() + ":00",
                          garageUpdates: true,
                          gameUpdates: true
                        }
                      }
                    }
                  )
                  .then(user =>
                    res.json({
                      prize: {
                        name: "Golden Ticket",
                        image: "/assets/img/golden-ticket.svg"
                      },
                      message: "Thanks for enabling notifications!"
                    })
                  );
              }
            } else {
              return res
                .status(401)
                .json({ message: "The playerId doesn't match the userId." });
            }
          });
      })
      .catch(err => {
        pino.error(err);
        return res.status(500).json({
          message: "An unknown error occurred. Please, try again later."
        });
      });
  }
);

app.post(
  "/api/calendar/claim",
  passport.authenticate(["bearer", "anonymous"], { session: false }),
  (req: UserRequest, res) => {
    const tokenUser = req.user;
    const userId = req.query.userId;
    // retrieve user
    stores.users
      .findOne({ _id: userId })
      .then(user => {
        if (
          user.auth &&
          ((tokenUser && tokenUser._id !== user._id) || !tokenUser)
        ) {
          return res.status(401).json({
            message: "You are not authorized to procceed."
          });
        }
        stores.claimedRewards
          .findAll({ userId }, { sort: { claimedAt: -1 }, limit: 1 })
          .then(rewards => {
            const latestClaimedReward = rewards[0];
            if (
              !latestClaimedReward ||
              !moment(latestClaimedReward.claimedAt).isSame(moment(), "day")
            ) {
              const summerData = {
                goldenTickets: 0,
                tickets: 0,
                ...user.summer
              };
              const rewardGoldenTickets = 1;
              const rewardTickets = 5 + Math.ceil(Math.random() * 5);
              summerData.goldenTickets += rewardGoldenTickets;
              summerData.tickets += rewardTickets;
              stores.claimedRewards
                .insert({
                  goldenTickets: rewardGoldenTickets,
                  tickets: rewardTickets,
                  claimedAt: new Date(),
                  userId: userId
                })
                .then(reward => {
                  stores.users
                    .updateOne(
                      { _id: userId },
                      { $set: { summer: summerData } }
                    )
                    .then(resp => res.json(reward));
                })
                .catch(err => {
                  pino.error(err);
                  return res.status(500).json({
                    message:
                      "An unknown error occurred. Please, try again later."
                  });
                });
            } else {
              return res.status(403).json({
                message: "You already claimed today's reward!"
              });
            }
          });
      })
      .catch(err => {
        pino.error(err);
        return res.status(500).json({
          message: "An unknown error occurred. Please, try again later."
        });
      });

    // retrieve latest claimed reward
    // if reward was claimed today, reject
  }
);

app.post("/api/feedback", (req, res) => {
  let generalRating = req.body.generalRating;
  let gameplayRating = req.body.gameplayRating;
  let graphicsRating = req.body.graphicsRating;
  const userId = req.body.userId;
  const observations = req.body.observations;
  try {
    generalRating = parseInt(generalRating, 10);
    gameplayRating = parseInt(gameplayRating, 10);
    graphicsRating = parseInt(graphicsRating, 10);
  } catch (err) {
    return res.sendStatus(403);
  }
  stores.surveyAnswers
    .insert({
      surveyId: 1,
      generalRating,
      gameplayRating,
      graphicsRating,
      userId,
      observations
    })
    .then(answer => {
      return res.json(answer);
    })
    .catch(err => {
      pino.error(err);
      return res.status(500).json({ error: err });
    });
});

const BearerStrategy = require("passport-http-bearer").Strategy;
const FacebookStrategy = require("passport-facebook").Strategy;
const AnonymousStrategy = require("passport-anonymous");

const AuthErrors = {
  UNKNOWN_ERROR: {
    error: "UNKNOWN_ERROR",
    message: "An unknown error ocurred. Please, try again later."
  },
  WRONG_PASSWORD: {
    error: "WRONG_PASSWORD",
    message: "This password is invalid."
  }
};

passport.use(
  new BearerStrategy((token, done) => {
    if (token) {
      jwt.verify(token, process.env.AUTH_SECRET, (err, decoded) => {
        if (err) {
          pino.error(err);
          return done(err);
        }
        const user = decoded;
        if (!user) return done(null, false);
        return done(null, user);
      });
    } else return done(null, false);
  })
);

passport.use(
  new FacebookStrategy(
    {
      clientID: process.env.FACEBOOK_APP_ID,
      clientSecret: process.env.FACEBOOK_APP_SECRET,
      callbackURL: `${process.env.SERVER_HOST}/api/auth/facebook/callback`,
      profileFields: ["id", "name", "email", "picture"],
      passReqToCallback: true
    },
    (req, accessToken, refreshToken, profile, done) => {
      const userId = req.query.state || "";
      const fbId = profile.id;
      stores.users
        .findOne({ "auth.facebookId": fbId })
        .then(user => {
          const userRealName = `${profile.name.givenName || ""} ${profile.name
            .middleName || ""} ${profile.name.familyName || ""}`;
          const userEmail =
            profile.emails.length > 0 ? profile.emails[0].value : null;
          const userPicture =
            profile.photos.length > 0 ? profile.photos[0].value : null;
          if (user) {
            const userAuth = user.auth;
            const update = { $set: {} };
            if (userAuth) {
              if (!userAuth.realName)
                update.$set["auth.realName"] = userRealName;
              if (!userAuth.avatarUrl)
                update.$set["auth.avatarUrl"] = userPicture;
              if (!userAuth.email) update.$set["auth.email"] = userEmail;
            }
            const shouldUpdate = Object.keys(update.$set).length > 0;
            if (shouldUpdate) {
              return stores.users
                .updateOne({ _id: user._id }, update)
                .then(user => done(null, user));
            } else {
              done(null, user);
            }
          } else {
            // there might already exist an user with this e-mail, we must retrieve him and update if that's the case
            stores.users.findOne({ "auth.email": userEmail }).then(user => {
              if (user) {
                stores.users
                  .updateOne(
                    { _id: user._id },
                    {
                      $set: {
                        "auth.facebookId": fbId,
                        "auth.realName": userRealName,
                        "auth.avatarUrl": userPicture
                      }
                    }
                  )
                  .then(user => done(null, user));
              } else {
                // we must make sure the user isn't trying to associate an
                // already associated user
                stores.users.findOne({ _id: userId }).then(user => {
                  if (user && user.auth && user.auth.username) {
                    done(null, false);
                  }
                  const experience = user ? user.experience : 0;
                  const level = user ? user.level : 0;
                  stores.users
                    .updateOne(
                      { _id: userId },
                      {
                        $set: {
                          experience,
                          level,
                          auth: {
                            facebookId: fbId,
                            email: userEmail,
                            realName: `${profile.name.givenName || ""} ${profile
                              .name.middleName || ""} ${profile.name
                              .familyName || ""}`,
                            avatarUrl: userPicture
                          }
                        }
                      },
                      { upsert: true, returnUpdatedDocs: true }
                    )
                    .then(user => done(null, user));
                });
              }
            });
          }
        })
        .catch(err => {
          pino.error(err);
          done(err);
        });
    }
  )
);

passport.use(new AnonymousStrategy());

app.get("/api/auth/facebook/login", (req, res, next) => {
  const userId = req.query.userId;
  passport.authenticate("facebook", {
    state: userId,
    display: "popup",
    scope: ["email", "public_profile"]
  })(req, res, next);
});

app.get(
  "/api/auth/facebook/callback",
  passport.authenticate("facebook", {
    session: false,
    scope: ["email", "public_profile"]
  }),
  (req: UserRequest, res) => {
    const user = req.user;
    if (user) {
      jwt.sign(user, process.env.AUTH_SECRET, {}, (err, token) => {
        if (err) {
          pino.error(err);
          return res.status(500).json(AuthErrors.UNKNOWN_ERROR);
        }
        game.fire(<Events.AddMedal>{
          type: Events.ADD_MEDAL,
          medalId: 1,
          userId: user._id
        });
        return res.contentType("html").send(`
              <!DOCTYPE html>
              <html>
                  <head>
                      <meta charset="utf-8">
                      <meta http-equiv="x-ua-compatible" content="ie=edge">
                      <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
                      <title>Splash Wars Facebook Redirect</title>
                  </head>
                  <body>
                      <script>
                          window.opener.popupLoginSuccess({user: ${JSON.stringify(
                            user
                          )}, token: "${token}"});
                          window.close();
                      </script>
                  </body>
              </html>
          `);
      });
    } else {
      res.status(404).json({ error: "User not found." });
    }
  }
);

app.get(
  "/api/account/me",
  passport.authenticate(["bearer", "anonymous"], { session: false }),
  async (req: UserRequest, res) => {
    // tokenUser is only not null if the user is authenticated (has a token).
    // if the user is anonymous, it will be null, so we need to check whether
    // its _id doesn't match an authenticated user.
    const tokenUser = req.user;
    const reqUserId = req.query.userId;
    if (tokenUser) {
      // We don't have to do anything else, since we trust the client if he has the token
      const arena = {
        totalVictories: (await stores.arenas.findAll({
          winners: tokenUser._id
        })).length
      };
      if (tokenUser.auth) delete tokenUser.auth.password;
      const user = await stores.users.findOne({ _id: tokenUser._id });
      if (user.auth) delete user.auth.password;
      return res.json({ ...user, arena });
    }
    if (!reqUserId)
      return res.status(400).json({ error: "No userId in query." });
    const user = await stores.users.findOne({ _id: reqUserId });
    if (!user)
      return res.status(404).json({ error: "No user has the informed id." });
    if (user && user._id !== reqUserId)
      return res.status(401).json({
        error: "The informed userId already belongs to an authenticated user."
      });
    const arena = {
      totalVictories: (await stores.arenas.findAll({ winners: user._id }))
        .length
    };
    if (user.auth) delete user.auth.password;
    return res.json({ ...user, arena });
  }
);

app.post(
  "/api/account/username",
  passport.authenticate("bearer", { session: false }),
  (req: UserRequest, res) => {
    const username = req.body.username;
    const user = req.user;
    // search for some user with this username
    if (username.length < GameConfig.auth.usernameMinLength) {
      return res.status(403).json({
        error: ApiAccountError.INVALID_USERNAME,
        message: `Your username needs to have at least ${
          GameConfig.auth.usernameMinLength
        } characters.`
      });
    }
    if (username.length > GameConfig.auth.usernameMaxLength) {
      return res.status(403).json({
        error: ApiAccountError.INVALID_USERNAME,
        message: `Your username needs to have at most ${
          GameConfig.auth.usernameMaxLength
        } characters.`
      });
    }
    if (!GameConfig.auth.usernameRegex.test(username)) {
      return res.status(403).json({
        error: ApiAccountError.INVALID_USERNAME,
        message: `Your username can only contain letters, numbers and underscore (_).`
      });
    }
    stores.users
      .findOne({ "auth.username": username })
      .then(match => {
        if (match)
          return res.status(403).json({
            error: ApiAccountError.USERNAME_TAKEN,
            message: "This username is already taken. Please, try another one."
          });
        stores.users
          .updateOne(
            { _id: user && user._id },
            { $set: { "settings.name": username, "auth.username": username } }
          )
          .then(user => {
            // we'll also need to generate a new JWT, since the old one will have the old username encoded in it
            jwt.sign(user, process.env.AUTH_SECRET, {}, (err, token) => {
              if (err) {
                pino.error(err);
                return res.sendStatus(500);
              }
              return res.json({ user, token });
            });
          });
      })
      .catch(err => {
        pino.error(err);
        return res.sendStatus(500);
      });
  }
);

app.post("/api/auth/local/signup", (req, res) => {
  const username = req.body.username;
  const email = req.body.email;
  const password = req.body.password;
  const userId = req.body.userId;
  if (
    username.length < GameConfig.auth.usernameMinLength ||
    username.length > GameConfig.auth.usernameMaxLength
  )
    return res.status(403).json({
      error: ApiAccountError.INVALID_USERNAME,
      message: `Your username must have between ${
        GameConfig.auth.usernameMinLength
      } and ${GameConfig.auth.usernameMaxLength} characters.`
    });
  if (!GameConfig.auth.usernameRegex.test(username))
    return res.status(403).json({
      error: ApiAccountError.INVALID_USERNAME,
      message:
        "Your username can only contain letters, numbers and underscore (_)."
    });
  if (
    password.length < GameConfig.auth.passwordMinLength ||
    password.length > GameConfig.auth.passwordMaxLength
  )
    return res.status(403).json({
      error: ApiAccountError.INVALID_PASSWORD,
      message: `Your password must have between ${
        GameConfig.auth.passwordMinLength
      } and ${GameConfig.auth.passwordMaxLength} characters.`
    });
  if (!GameConfig.auth.emailRegex.test(email))
    return res.status(403).json({
      error: ApiAccountError.INVALID_EMAIL,
      message: "The provided email address is not valid."
    });
  bcrypt.hash(password, 10, (err, hash) => {
    if (err) {
      pino.error(err);
      return res.status(500).json({
        error: ApiAccountError.UNKNOWN_ERROR,
        message: "An unknown error occurred. Please, try again later."
      });
    }
    const promises = [
      stores.users.findOne({ "auth.email": email }),
      stores.users.findOne({ "auth.username": username })
    ];
    Promise.all(promises).then(responses => {
      if (responses[0])
        return res.status(403).json({
          error: ApiAccountError.EMAIL_TAKEN,
          message: "There already is an account with this e-mail address."
        });
      if (responses[1])
        return res.status(403).json({
          error: ApiAccountError.USERNAME_TAKEN,
          message: "This username is already taken. Please, try another one."
        });

      // We must make sure that the user isn't attempting
      // to override an already authenticated user
      stores.users.findOne({ _id: userId }).then(user => {
        if (user && user.auth && user.auth.username) {
          return res.status(403).json({
            error: ApiAccountError.USER_ALREADY_ASSOCIATED,
            message: "The given user is already associated with an account."
          });
        }
        const experience = user ? user.experience : 0;
        const level = user ? user.level : 0;
        stores.users
          .updateOne(
            { _id: userId },
            {
              $set: {
                experience,
                level,
                auth: {
                  email,
                  username,
                  password: hash
                },
                settings: {
                  name: username
                }
              }
            }
          )
          .then(user => {
            if (user.auth) delete user.auth.password;
            jwt.sign(user, process.env.AUTH_SECRET, {}, (err, token) => {
              if (err) {
                pino.error(err);
                return res.status(500).json({
                  error: ApiAccountError.UNKNOWN_ERROR,
                  message: "An unknown error occurred. Please, try again later."
                });
              }
              game.fire(<Events.AddMedal>{
                type: Events.ADD_MEDAL,
                medalId: 1,
                userId: user._id
              });
              return res.json({ user, token });
            });
          })
          .catch(err => {
            pino.error(err);
            return res.status(500).json({
              error: ApiAccountError.UNKNOWN_ERROR,
              message: "An unknown error occurred. Please, try again later."
            });
          });
      });
    });
  });
});

app.post("/api/auth/local/login", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  if (
    !username ||
    username.length < GameConfig.auth.usernameMinLength ||
    username.length > GameConfig.auth.usernameMaxLength
  ) {
    return res.status(400).json({
      error: ApiAccountError.INVALID_USERNAME,
      message: `Your username must have between ${
        GameConfig.auth.usernameMinLength
      } and ${GameConfig.auth.usernameMaxLength} characters.`
    });
  }
  if (
    !password ||
    password.length < GameConfig.auth.passwordMinLength ||
    password.length > GameConfig.auth.passwordMaxLength
  ) {
    return res.status(400).json({
      error: ApiAccountError.INVALID_PASSWORD,
      message: `Your password must have between ${
        GameConfig.auth.passwordMinLength
      } and ${GameConfig.auth.passwordMaxLength} characters.`
    });
  }

  stores.users
    .findOne({
      $or: [{ "auth.username": username }, { "auth.email": username }]
    })
    .then((user: any) => {
      if (!user) {
        // We'll fallback to try loading the user with his email
        return res.status(401).json({
          error: ApiAccountError.INVALID_USERNAME,
          message: "There's no user with this username."
        });
      }

      const authData = { ...user.auth };

      if (!authData.password) {
        return res.status(500).json({
          error: ApiAccountError.USER_NO_PASSWORD,
          message: "You need to log in with Facebook to play with this account."
        });
      }

      bcrypt
        .compare(password, authData.password)
        .then(doesMatch => {
          if (doesMatch) {
            // generate a token
            delete user.password;
            return jwt.sign(user, process.env.AUTH_SECRET, {}, (err, token) => {
              if (err) {
                pino.error(err);
                return res.status(500).json(AuthErrors.UNKNOWN_ERROR);
              }
              return res.json({ user, token });
            });
          }
          return res.status(401).json({
            error: ApiAccountError.INVALID_PASSWORD,
            message: "The password you entered is incorrect."
          });
        })
        .catch(err => {
          pino.error(err);
          return res.status(401).json({
            error: ApiAccountError.UNKNOWN_ERROR,
            message: "An unknown error happened. Please, try again later."
          });
        });
    })
    .catch(err => {
      pino.error(err);
      return res.status(401).json({
        error: ApiAccountError.UNKNOWN_ERROR,
        message: "An unknown error happened. Please, try again later."
      });
    });
});

app.post(
  "/api/campaigns/evolution",
  passport.authenticate(["bearer", "anonymous"], { session: false }),
  async (req: UserRequest, res) => {
    const tokenUser = req.user;
    const userId = req.query.userId;
    try {
      const user = await stores.users.findOne({ _id: userId });
      if (!user || (user.auth && user.auth.username && !req.user)) {
        return res.status(401).json({
          message: "You are not authorized to procceed."
        });
      }
      // Check if user has claimed this campaign yet
      const userCampaigns = { ...user.campaigns };
      if (userCampaigns.evolution) {
        return res.json({
          error: ApiCampaignError.ALREADY_CLAIMED,
          message: "You have already claimed your gifts."
        });
      } else {
        const ships = GameConfig.ships.filter(
          s => s.id !== GameConfig.tank.defaultShipType
        );
        const rewardShipIdx = Math.floor(Math.random() * ships.length);
        const rewardShip = ships[rewardShipIdx];
        const ship = await stores.ships.insert({
          craftableId: rewardShip.crafting.craftableId,
          ingredients: rewardShip.crafting.items.map(
            ingredient =>
              ingredient.any ? ingredient.any[0] : ingredient.exact
          ),
          userId: userId
        });
        const summerData = {
          goldenTickets: 0,
          tickets: 0,
          ...user.summer
        };
        const rewardGoldenTickets = 3;
        const rewardTickets = 20;
        summerData.goldenTickets += rewardGoldenTickets;
        summerData.tickets += rewardTickets;
        await stores.users.updateOne(
          { _id: userId },
          {
            $set: {
              "campaigns.evolution": true,
              summer: summerData
            },
            $push: {
              ships: ship._id
            }
          }
        );
        return res.json({
          prizes: [
            { name: rewardShip.name, image: rewardShip.sprites.default },
            {
              name: "Golden Tickets x3",
              image: "/assets/img/golden-ticket.svg"
            },
            { name: "Tickets x20", image: "/assets/img/ticket.svg" }
          ],
          message: "Click in the ship at the Garage to upgrade it!"
        });
      }
    } catch (err) {
      pino.error(err);
      return res.status(500).json({});
    }
  }
);

app.post(
  "/api/checkin",
  passport.authenticate(["bearer", "anonymous"], { session: false }),
  (req: UserRequest, res) => {
    const tokenUser = req.user;
    const userId = req.query.userId;
    stores.users
      .findOne({ _id: userId })
      .then(user => {
        if (user.auth && user.auth.username && !req.user) {
          return res.status(401).json({
            message: "You are not authorized to procceed."
          });
        }
        stores.claimedRewards
          .findAll({
            userId,
            createdAt: {
              $gt: moment()
                .startOf("day")
                .toDate()
            }
          })
          .then(rewards => {
            if (rewards.length === 0) {
              // user has not claimed his reward yet
              stores.uiNotifications
                .findAll({
                  userId,
                  component: UiNotificationComponent.REWARDS,
                  status: UiNotificationStatus.UNREAD
                })
                .then(notifications => {
                  if (notifications.length === 0) {
                    stores.uiNotifications
                      .insert({
                        component: UiNotificationComponent.REWARDS,
                        status: UiNotificationStatus.UNREAD,
                        userId,
                        title: "A new reward is available for you!"
                      })
                      .then(n => res.json({}));
                  } else return res.json({});
                })
                .catch(err => {
                  pino.error(err);
                  return res.json({});
                });
            } else return res.json({});
          })
          .catch(err => {
            pino.error(err);
            return res.json({});
          });
      })
      .catch(err => {
        pino.error(err);
        return res.json({});
      });
  }
);

app.post(
  "/api/buy/:itemName",
  passport.authenticate(["bearer", "anonymous"], { session: false }),
  (req: UserRequest, res) => {
    const tokenUser = req.user;
    const userId = req.query.userId;
    stores.users
      .findOne({ _id: userId })
      .then(user => {
        if (user.auth && user.auth.username && !req.user) {
          return res.status(401).json({
            message: "You are not authorized to procceed."
          });
        }
        
        const itemName = req.params.itemName;

        const item = GameConfig.shop.find(i => i.name === itemName );
        if(item){
          if(user.gold && item.price <= user.gold){
            switch(item.name){
            case 'ticket':
              stores.users.updateOne({_id: userId}, {$inc: {gold: - item.price, "summer.tickets" : 1}});
              break;
            case 'golden-ticket':
              stores.users.updateOne({_id: userId}, {$inc: {gold: - item.price, "summer.goldenTickets" : 1}});
              break;
            }

            return res.json({ok: true, message: "You obtained a " + item.label + "."});
          }
          else{
            return res.status(403).json({message: "You don't have enough gold."})
          }
        }
        else{
          return res.status(400).json({message: "This item doesn't exist."})
        }
        


      })
      .catch(err => {
        pino.error(err);
        return res.json({});
      });
  }
);


app.use(Raven.errorHandler());

// Error pages
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "www/404.html"));
});
