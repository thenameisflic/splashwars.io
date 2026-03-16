import { RankingItem } from "../entities";
import { BufferUtils } from "../utils";
import { PlayerTransformer } from "../transformers";

export class RankingTransformer {
  static encode(ranking: RankingItem) {
    const team = PlayerTransformer.encodeProperty("team", ranking.team);
    const percentage = this.encodeProperty("percentage", ranking.percentage);
    const kills = this.encodeProperty("kills", ranking.kills);
    return BufferUtils.concat(team, percentage, kills);
  }

  static encodeProperty(name: string, value: any): ArrayBuffer {
    switch (name) {
      case "percentage":
        return BufferUtils.toUint16(value * 100);
      case "kills":
        return BufferUtils.toUint16(value);
      default:
        throw new Error("Trying to encode unknown property: " + name);
    }
  }

  static encodeArray(ranking: RankingItem[]) {
    let buffer = new ArrayBuffer(0);
    ranking.forEach(r => {
      buffer = BufferUtils.concat(buffer, this.encode(r));
    });
    return buffer;
  }

  static decode(buffer: ArrayBuffer, offset = 0): RankingItem {
    return {
      team: PlayerTransformer.decodeProperty("team", buffer, offset),
      percentage: this.decodeProperty("percentage", buffer, offset + 1) / 100,
      players: [],
      kills: this.decodeProperty("kills", buffer, offset + 3)
    };
  }

  static decodeArray(buffer: ArrayBuffer, offset = 0): RankingItem[] {
    const amount = (buffer.byteLength - offset) / 5;
    const response = <RankingItem[]>[];
    for (let i = 0; i < amount; i++) {
      const rankingItem = this.decode(
        buffer.slice(i * 5 + offset, (i + 1) * 5 + offset)
      );
      response.push(rankingItem);
    }
    return response;
  }

  static decodeProperty(name: string, buffer: ArrayBuffer, offset = 0): any {
    switch (name) {
      case "percentage":
        return BufferUtils.fromUint16(buffer, offset);
      case "kills":
        return BufferUtils.fromUint16(buffer, offset);
      default:
        throw new Error("Trying to decode unknown property: " + name);
    }
  }
}
