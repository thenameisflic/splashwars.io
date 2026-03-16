import JobQueue from "./queue";
import { GameStores } from "../stores";
import { GameConfig } from "../../../game-config";
import { checkStatus } from "../../shared/utils";
import {
  CraftableType,
  JobType,
  UiNotificationComponent,
  UiNotificationStatus
} from "../../shared/enums";
import * as pinoLogger from "pino";
import fetch from "node-fetch";
import { each } from "async";
const pino = pinoLogger();

export default (queue: JobQueue, stores: GameStores) => {
  queue.define(JobType.CRAFT, (job, done) => {
    const jobData = job.attrs.data;
    pino.info(
      `Started job ${JobType.CRAFT} with data ${JSON.stringify(jobData)}`
    );
    // Retrieve the desired craftable
    const craftables = GameConfig.ships;
    const craftable = craftables.find(
      c => String(c.crafting.craftableId) === String(jobData.craftableId)
    );
    if (!craftable)
      return done(new Error("No craftable was found with given craftableId!"));
    if (craftable.crafting.craftableType === CraftableType.SHIP) {
      stores.ships
        .insert({
          craftableId: craftable.crafting.craftableId,
          ingredients: jobData.ingredients,
          userId: jobData.userId
        })
        .then(ship => {
          stores.users
            .updateOne(
              {
                _id: jobData.userId
              },
              {
                $push: {
                  ships: ship._id
                }
              }
            )
            .then(user => {
              stores.uiNotifications.insert({
                component: UiNotificationComponent.GARAGE,
                status: UiNotificationStatus.UNREAD,
                userId: jobData.userId,
                title: `Your ${craftable.name} has been completed.`
              });

              fetch("https://onesignal.com/api/v1/notifications", {
                method: "post",
                headers: {
                  Authorization: `Basic ${process.env.ONESIGNAL_API_KEY}`,
                  "Content-Type": "application/json; charset=utf-8"
                },
                body: JSON.stringify({
                  app_id: process.env.ONESIGNAL_APP_ID,
                  contents: {
                    en:
                      "Your ship is ready to use and waiting for you at your garage!"
                  },
                  filters: [
                    {
                      field: "tag",
                      key: "userId",
                      relation: "=",
                      value: jobData.userId
                    }
                  ],
                  chrome_web_icon: `${process.env.SERVER_HOST}${
                    craftable.pngImage
                  }`,
                  url: `${process.env.SERVER_HOST}?tab=garage`
                })
              })
                .then(checkStatus)
                .then(r => r.json())
                .then(response => {
                  pino.info(response);
                })
                .catch(error => {
                  pino.error("OneSignal Notification error - " + error.msg);
                });

              done();
            })
            .catch(err => done(new Error(err)));
        });
    } else
      return done(
        new Error(`Unknown craftable type ${craftable.crafting.craftableType}!`)
      );
  });
};
