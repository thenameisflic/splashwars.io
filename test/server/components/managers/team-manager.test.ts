import { Team } from "../../../../src/shared/enums";
import { TeamManager } from "../../../../src/server/components/managers";
import { GameConfig } from "../../../../game-config";
import * as Factories from "../../../factories";
import * as extend from "extend";
import { expect } from "chai";

xdescribe("Team Manager", () => {
  it("should not allow to players to have same team if there are free teams", () => {
    const teams = GameConfig.teams.slice(0, 4);
    const teamManager = new TeamManager(teams);
    /*
        const out1 = teamManager.getUnusedTeam();
        const out2 = teamManager.getUnusedTeam();
        const out3 = teamManager.getUnusedTeam();
        expect(out1).not.to.equal(out2);
        expect(out1).not.to.equal(out3);
        expect(out2).not.to.equal(out3);
        */
  });

  it("should free teams", () => {
    const teams = GameConfig.teams.slice(0, 3);
    const teamManager = new TeamManager(teams);
    /*
        const out1 = teamManager.getUnusedTeam();
        const out2 = teamManager.getUnusedTeam();
        teamManager.freeTeam(out1);
        expect(teamManager.getUnusedTeam()).to.equal(out1);
        */
  });
});
