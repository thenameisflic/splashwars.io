import { h, render, Component } from "preact";
import { AuthManager } from "../../auth-manager";
import { checkStatus } from "../../../shared/utils";
import { SkillTree, Skill } from "../../../../config/skill-trees";
import { GameConfig } from "../../../../game-config";
import { TicketCounter } from "./ticket-counter";
import { Loader } from "./loader";
const basicModal = require("../../vendor/basicmodal");

interface SkillTreeRendererData {
  enabledSkills: number[];
  appliedSkills: number[];
  unlockedSkills: number[];
  summerData: {
    goldenTickets: number;
    tickets: number;
  };

}

interface SkillTreeRendererOptions {
  onUpdate: () => void;
  onSkillUnlock: (skill: Skill) => void;
  onSkillApply: (skill: Skill) => void;
}

interface SkillTreeProps {
  summerData: { goldenTickets: number; tickets: number };
  shipId: string;
  appliedSkills: number[];
  enabledSkills: number[];
  unlockedSkills: number[];
  onUpdate: Function;
  onSkillUnlock: (skill: Skill) => void;
  onSkillApply: (skill: Skill) => void;
  onRequestToggleSkillTree: () => any;
}

interface SkillTreeState {
  unlockedSkills: Skill[];
  enabledSkills: Skill[];
  appliedSkills: Skill[];
  activeTree: SkillTree;
  hoveredLevelIdx: number;
  savingChanges: boolean;
  changesSaved: boolean;
}

const getSkillImage = (skillId: number) => "#swsvg-skill-" + skillId;
const getSkillGraphic = (skillId: number) =>
  `<use xlink:href="${getSkillImage(skillId)}" />`;

export class CSkillTree extends Component<SkillTreeProps, SkillTreeState> {
  constructor(props: SkillTreeProps) {
    super();
    this.refreshEnabledSkills(props.enabledSkills);
    this.refreshAppliedSkills(props.appliedSkills);
    this.refreshUnlockedSkills(props.unlockedSkills);
  }

  componentDidMount() {
    this.setState({
      ...this.state,
      activeTree: GameConfig.skillTrees[0]
    });
  }

  refreshAppliedSkills(skills: number[]) {
    this.setState({
      appliedSkills: skills.map(skillId =>
        GameConfig.skills.find(s => String(s.id) === String(skillId))
      )
    });
  }

  refreshUnlockedSkills(skills: number[]) {
    this.setState({
      ...this.state,
      unlockedSkills: skills.map(skillId =>
        GameConfig.skills.find(s => String(s.id) === String(skillId))
      )
    });
  }

  refreshEnabledSkills(skills: number[]) {
    this.setState({
      ...this.state,
      enabledSkills: new Array(GameConfig.tank.maxShipLevel + 1)
        .fill(null)
        .map((v, idx) => {
          const skill = skills[idx];
          return GameConfig.skills.find(s => String(s.id) === String(skill));
        })
    });
  }

  render(props: SkillTreeProps, state: SkillTreeState) {
    const setActiveTree = (tree: SkillTree) => {
      this.setState({ ...state, activeTree: tree });
    };

    const setHoveredLevel = (levelIdx: number) => {
      this.setState({ ...state, hoveredLevelIdx: levelIdx });
    };

    const unsetHoveredLevel = () => {
      this.setState({ ...state, hoveredLevelIdx: undefined });
    };

    return (
      <div class="row">
        <div onMouseLeave={unsetHoveredLevel}>
        
          <div
            class="h-50px row align-items-center"
            style="position: relative; top: 6px;"
          >
            <TicketCounter
              goldenTickets={props.summerData.goldenTickets}
              tickets={props.summerData.tickets}
            />
            <span class="ml-8">
              <Loader
                loading={state.savingChanges}
                success={state.changesSaved}
                error={false}
              />
            </span>
          </div>
          <div class="tab-body br-0">
            {state.enabledSkills.map((skill, levelIdx) => {
              return (
                <li
                  class={`pl-8 pt-4 pb-4 br-0 row align-items-center h-90px ${state.hoveredLevelIdx ===
                    levelIdx && "highlighted"}`}
                  onMouseEnter={setHoveredLevel.bind(this, levelIdx)}
                >
                  <div
                    class={`item-icon circle p-0 ${skill &&
                      "item-icon--active"}`}
                  >
                    {skill && (
                      <svg role="img" style="width: 48px; height: 48px;">
                        <use xlinkHref={getSkillImage(skill.id)} />
                      </svg>
                    )}
                  </div>
                  <div class="ml-4 w-160px">
                    <h2 class="m-0">Level {levelIdx + 1}</h2>
                    {skill && <span class="mt-4">{skill.name}</span>}
                  </div>
                </li>
              );
            })}
          </div>
        </div>
        <div class="flex p-0">
          <nav
            class="row space-around align-items-stretch h-50px"
            style="position: relative; top: 8px;"
          >
            {GameConfig.skillTrees.map(tree => (
              <a
                class={`tab ${state.activeTree === tree && "tab--active"}`}
                onClick={setActiveTree.bind(this, tree)}
                href="javascript:void(0)"
              >
                {tree.name}
              </a>
              
            ))}
            <a
                class={`tab`}
                onClick={this.props.onRequestToggleSkillTree}    
                href="javascript:void(0)"
              >
                &times;Close
              </a>
          </nav>
          <div class="tab-body bl-0" onMouseLeave={unsetHoveredLevel}>
            {state.activeTree &&
              state.activeTree.skills.map((level, levelIdx) => {
                return (
                  <div
                    class={`pl-8 pt-4 pb-4 bl-0 bt-0 flex row space-around align-items-center h-90px ${state.hoveredLevelIdx ===
                      levelIdx && "highlighted"}`}
                    onMouseEnter={setHoveredLevel.bind(this, levelIdx)}
                  >
                    {level.map(skill =>
                      this.renderSkill(
                        skill,
                        levelIdx,
                        state.unlockedSkills,
                        state.appliedSkills,
                        state.enabledSkills,
                        props.shipId
                      )
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    );
  }

  enableSkill(skill: Skill, level: number) {
    this.state.enabledSkills[level] = skill;
    this.setState(this.state);
    this.updateShip(this.props.shipId);
  }

  updateShip(shipId: string) {
    this.setState({ ...this.state, savingChanges: true });
    AuthManager.checkLoginStatus().then(({ token, userId }) => {
      fetch(`/api/garage/${shipId}/skills?userId=${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({
          skills: this.state.enabledSkills.map(s => (s ? s.id : null))
        })
      })
        .then(checkStatus)
        .then(r => r.json())
        .then(response => {
          this.props.onUpdate(response);
          this.setState({
            ...this.state,
            savingChanges: false,
            changesSaved: true
          });
        })
        .catch(err => {
          if (err.response) {
            err.response.json().then(response => {
              basicModal.show({
                body: `<h2 class="ta-c">${response.message}</h2>`,
                buttons: {
                  action: {
                    title: "OK",
                    fn: basicModal.close
                  }
                }
              });
            });
          } else {
            console.error(err);
          }
        });
    });
    return false;
  }

  renderSkill(
    skill: Skill,
    levelIdx: number,
    unlockedSkills: Skill[],
    appliedSkills: Skill[],
    enabledSkills: Skill[],
    shipId: string
  ) {
    const isUnlocked = unlockedSkills.find(s => s && s.id === skill.id);
    const isUnlockable =
      !isUnlocked && this.props.summerData.goldenTickets >= skill.unlockCost;
    const isActive = enabledSkills.find(s => s && s.id === skill.id);
    const isApplied = appliedSkills.find(s => s && s.id === skill.id);
    const isAppliable =
      !isApplied &&
      isUnlocked &&
      this.props.summerData.tickets >= skill.applyCost;
    let isAvailable = true;
    // check if user has all skills of the above level
    const previousLevel =
      levelIdx > 0 ? this.state.activeTree.skills[levelIdx - 1] : null;
    if (previousLevel) {
      for (let i = 0; i < previousLevel.length; i++) {
        const previousSkill = previousLevel[i];
        if (!unlockedSkills.find(s => s && s.id === previousSkill.id))
          isAvailable = false;
      }
    }

    const onClick = () => {
      if (!isAvailable) {
        return basicModal.show({
          body: `<h2 class="ta-c">You can't unlock this skill yet.</h2><h4 class="ta-c">You must unlock all skills above first.</h4>`,
          buttons: {
            action: {
              fn: basicModal.close
            }
          }
        });
      }
      if (isUnlockable) return this.unlockSkill(skill, shipId);
      if (isAppliable) return this.applySkill(skill, shipId, levelIdx);
      if (isUnlocked && isApplied) return this.enableSkill(skill, levelIdx);
    };

    const getClasses = () => {
      return `align-items-center justify-center item-icon item-icon--small p-0 circle
                    ${!isAvailable && "item-icon--disabled"}
                    ${!isUnlockable && !isUnlocked ? "item-icon--disabled" : ""}
                    ${
                      isUnlocked && !isAppliable && !isApplied
                        ? "item-icon--disabled"
                        : ""
                    }
                    ${isActive && "item-icon--active"} `.replace(/\n/g, " ");
    };

    const getIcon = () => {
      if (!isAvailable) {
        return (
          <span class="row align-items-center">
            <img
              style="width: 20px; height: 20px;"
              src="/assets/img/lock.svg"
            />
          </span>
        );
      }
      if (!isUnlocked) {
        return (
          <span class="row align-items-center">
            <img
              style="width: 20px; height: 20px;"
              class="mr-1"
              src="/assets/img/golden-ticket.svg"
            />
            {skill.unlockCost}
          </span>
        );
      }
      if (!isApplied) {
        return (
          <span class="row align-items-center">
            <img
              style="width: 20px; height: 20px;"
              class="mr-1"
              src="/assets/img/ticket.svg"
            />
            {skill.applyCost}
          </span>
        );
      }
      return (
        <svg role="img" style="width: 48px; height: 48px;">
          <use xlinkHref={getSkillImage(skill.id)} />
        </svg>
      );
    };

    const getName = () => {
      return isAvailable ? skill.name : "???";
    };

    const getTooltip = () => {
      return isAvailable
        ? skill.description
        : `Unlock all skills above to view!`;
    };

    const getTooltipPosition = () => {
      return levelIdx === 0 ? "right" : "up";
    };

    return (
      <div
        data-balloon-pos={getTooltipPosition()}
        data-balloon-length="medium"
        data-balloon={getTooltip()}
        class="ta-c item-icon-container align-items-center justify-center w-64px"
        onClick={onClick}
      >
        <div class={getClasses()}>{getIcon()}</div>
        <span class="skill-title">{getName()}</span>
      </div>
    );
  }

  unlockSkill(skill: Skill, shipId: string) {
    basicModal.show({
      body: `<h1 class="ta-c">Unlock ${
        skill.name
      }?</h1><h2 class="ta-c">You'll spend <img src="/assets/img/golden-ticket.svg" class="mr-1">${
        skill.unlockCost
      } Golden Ticket(s).</h2>`,
      buttons: {
        cancel: {
          fn: basicModal.close
        },
        action: {
          fn: () => {
            AuthManager.checkLoginStatus().then(({ token, userId }) => {
              this.setState({ ...this.state, savingChanges: true });
              fetch(`/api/account/skills/unlock?userId=${userId}`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: token && `Bearer ${token}`
                },
                body: JSON.stringify({ skillId: skill.id })
              })
                .then(checkStatus)
                .then(r => r.json())
                .then(skills => {
                  basicModal.close();
                  this.refreshUnlockedSkills(skills);
                  this.setState({
                    ...this.state,
                    savingChanges: false,
                    changesSaved: true
                  });
                  this.props.onSkillUnlock && this.props.onSkillUnlock(skill);
                })
                .catch(err => {
                  if (err.response) {
                    err.response.json().then(err => {
                      basicModal.show({
                        body: `<h2 class="ta-c">${err.message}</h2>`,
                        buttons: {
                          action: {
                            title: "OK",
                            fn: basicModal.close
                          }
                        }
                      });
                      this.setState({ ...this.state, savingChanges: false });
                    });
                  } else {
                    console.error(err);
                  }
                });
            });
          }
        }
      }
    });
  }

  applySkill(skill: Skill, shipId: string, levelIdx: number) {
    AuthManager.checkLoginStatus().then(({ token, userId }) => {
      this.setState({ ...this.state, savingChanges: true });
      fetch(`/api/garage/${shipId}/apply?userId=${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token && `Bearer ${token}`
        },
        body: JSON.stringify({ skillId: skill.id })
      })
        .then(checkStatus)
        .then(r => r.json())
        .then(({ skills, enabledSkills }) => {
          this.state.enabledSkills[levelIdx] = skill;
          this.setState({
            ...this.state,
            savingChanges: false,
            changesSaved: true
          });

          this.refreshAppliedSkills(skills);
          this.props.onSkillApply && this.props.onSkillApply(skill);
        })
        .catch(err => {
          if (err.response) {
            err.response.json().then(response => {
              basicModal.show({
                body: `<h2 class="ta-c">${response.message}</h2>`,
                buttons: {
                  action: {
                    fn: basicModal.close
                  }
                }
              });
            });
          } else console.error(err);
        });
    });
  }

  componentWillReceiveProps(nextProps: SkillTreeProps) {
    if (nextProps.shipId !== this.props.shipId) {
      this.refreshEnabledSkills(nextProps.enabledSkills);
      this.refreshAppliedSkills(nextProps.appliedSkills);
    }
  }
}
