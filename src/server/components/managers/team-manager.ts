import { Team } from "../../../shared/enums";
import { SerializablePlayer } from "../../../shared/entities";

interface TeamStat {
  teamIndex: Team;
  uses: number;
}

export class TeamManager {
  private teams: TeamStat[];

  constructor(teams) {
    this.teams = teams.map((t, index) => {
      return {
        uses: 0,
        teamIndex: index
      };
    });
    this.teams.splice(0, 1); // We need to remove the zeroeth team
  }

  getUnusedTeam(players: SerializablePlayer[]) {
    this.teams = this.teams.map(t => {
      return {
        uses: players.filter(p => String(p.team) === String(t.teamIndex))
          .length,
        teamIndex: t.teamIndex
      };
    });
    const freeTeams = this.teams.filter(t => t.uses < 1);
    const teamIndex = freeTeams.length
      ? freeTeams[Math.floor(Math.random() * freeTeams.length)].teamIndex
      : this.teams[Math.floor(Math.random() * this.teams.length)].teamIndex;
    return teamIndex;
  }
}
