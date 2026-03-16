import { GameComponent } from "../../../gamux";
import { GameConfig } from "../../../../game-config";
import { BufferUtils } from "../../../shared/utils";
import { RankingTransformer } from "../../../shared/transformers";
import * as Events from "../../server-events";
import * as Messages from "../../../shared/messages";
import { each } from "async";

export class RankingNetwork extends GameComponent {
  constructor(getSocketById: (id: number) => WebSocket) {
    super();
    this.addEventListener({
      type: Events.NOTIFY_RANKING_UPDATED,
      callback: (event: Events.NotifyRankingUpdated) => {
        // send the core ranking to everybody
        // const message = BufferUtils.concat(Messages.RANKING_UPDATED, RankingTransformer.encodeArray(top));
        // sendToAll(message);

        // send the player own stats for himself
        event.ranking.forEach(r => {
          each(r.players, p => {
            const top =
              event.ranking.length < GameConfig.ranking.rankingMax
                ? event.ranking
                : event.ranking.slice(0, GameConfig.ranking.rankingMax);
            if (!top.includes(r)) top.push(r);
            const socket = getSocketById(p.id);
            if (socket && socket.readyState === socket.OPEN)
              socket.send(
                BufferUtils.concat(
                  Messages.RANKING_UPDATED,
                  RankingTransformer.encodeArray(top)
                )
              );
          });
        });
      }
    });
  }
}
