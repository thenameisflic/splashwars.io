import { GameNetwork } from "../network";
import { NotifyMedalAdded, NOTIFY_MEDAL_ADDED } from "../../server-events";
import  { UINotificationStore, UserStore } from "../../stores";
import  { UiNotificationComponent, UiNotificationStatus } from "../../../shared/enums";
import * as pinoLogger from "pino";
const pino = pinoLogger();

export class MedalManager {
  constructor(private network: GameNetwork, private usersDb: UserStore, private uiNotificationsDb: UINotificationStore) {}

  async addMedal(userId: string, medalId: number) {
    // Check if the user already has the medal
    const user = await this.usersDb.findOne({_id: userId});
    if (user) {
      const userMedals = user.medals || [];
      if (!userMedals.find(m => m === medalId)) {
        this.usersDb.updateOne({_id: userId}, {$push: {medals: medalId}});
        const evt: NotifyMedalAdded = {
          type: NOTIFY_MEDAL_ADDED,
          medalId,
          userId
        };
        this.network.fire(evt);

        /*
        this.uiNotificationsDb.insert({
          component: `${UiNotificationComponent.MEDAL}/${medalId}`,
          status: UiNotificationStatus.UNREAD,
          userId: userId,
          title: `You got a new medal!`
        });
        */
      } else {
        // Do nothing: the user already has this medal
      }
    } else {
      pino.error(`Tried to addMedal to user with id ${userId}, but he couldn't be found.`);
    }
  }
}
