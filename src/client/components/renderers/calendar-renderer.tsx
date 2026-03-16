const basicModal = require("../../vendor/basicmodal");
import { checkStatus } from "../../../shared/utils";
import { Loader } from "./loader";
import { AuthManager } from "../../auth-manager";
import { GameConfig } from "../../../../game-config";
import { TicketCounter } from "./ticket-counter";
import { h, render, Component } from "preact";
declare var OneSignal: any;

export class CalendarRenderer {
  constructor(
    summerData: { goldenTickets: number; tickets: number },
    onRewardClaim: (reward: { goldenTickets: number; tickets: number }) => void
  ) {
    const container = document.getElementById("calendarWidgetContainer");
    render(
      <CalendarWidget summerData={summerData} onRewardClaim={onRewardClaim} />,
      container,
      container.lastElementChild
    );
  }
}

interface CalendarProps {
  onRewardClaim: (reward: { goldenTickets: number; tickets: number }) => void;
  summerData: { goldenTickets: number; tickets: number };
}

interface ClaimedReward {
  day: Day;
}

interface CalendarState {
  month: number;
  claimedRewards: ClaimedReward[];
  loading: boolean;
  success: boolean;
  error: boolean;
}

interface Day {
  number: number;
}

interface Week {
  number: number;
  days: Day[];
}

function daysInMonth(year: number, month: number): Week[] {
  const date = new Date(year, month, 1);
  const weeks: Week[] = [];
  weeks.push({ number: 0, days: [] });
  while (date.getMonth() === month) {
    const currentWeek = weeks[weeks.length - 1];
    if (date.getDay() === 6)
      weeks.push({ number: currentWeek.number + 1, days: [] });
    currentWeek.days.push({ number: date.getDate() });
    date.setDate(date.getDate() + 1);
  }
  return weeks;
}

function getDayFromIsoString(isoString: string) {
  return parseInt(isoString.split("-")[2].split("T")[0], 10);
}

class CalendarWidget extends Component<CalendarProps, CalendarState> {
  refresh() {
    this.setState({ ...this.state, loading: true });
    AuthManager.checkLoginStatus().then(({ token, userId }) => {
      fetch(`/api/calendar?userId=${userId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: token && `Bearer ${token}`
        }
      })
        .then(checkStatus)
        .then(r => r.json())
        .then(({ month, rewards }) => {
          this.setState({
            ...this.state,
            claimedRewards: rewards.map(r => {
              return { day: { number: getDayFromIsoString(r.claimedAt) } }; // Get day from ISO 8601 string
            }),
            month
          });
          this.setState({ ...this.state, loading: false });
        })
        .catch(({ response }) => {
          response.json().then(response => {
            basicModal.show({
              body: `<h2 class="ta-c">${response.message}</h2>`,
              buttons: {
                action: {
                  fn: basicModal.close
                }
              }
            });
            this.setState({ ...this.state, loading: false });
          });
        });
    });
  }

  componentDidMount() {
    this.refresh();
  }

  claimDailyReward() {
    AuthManager.checkLoginStatus().then(({ token, userId }) => {
      this.setState({ ...this.state, loading: true });
      fetch(`/api/calendar/claim?userId=${userId}`, {
        method: "post",
        headers: {
          Authorization: token && `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      })
        .then(checkStatus)
        .then(r => r.json())
        .then(reward => {
          OneSignal.getNotificationPermission(notificationPermission => {
            OneSignal.isPushNotificationsEnabled(isPushEnabled => {
              basicModal.show({
                body: `<h2 class="ta-c">Your rewards:</h2>
                                    <h4 class="ta-c"><img src="/assets/img/golden-ticket.svg"> Golden Ticket x${
                                      reward.goldenTickets
                                    }</h4>
                                    <h4 class="ta-c"><img src="/assets/img/ticket.svg"> Ticket x${
                                      reward.tickets
                                    }</h4>`,
                buttons: {
                  action: {
                    fn: () => {
                      if (
                        !isPushEnabled &&
                        notificationPermission === "default"
                      ) {
                        basicModal.show({
                          body: `<div class="reward-container ta-c block-center"><div class="reward-background"></div><img class="reward-image" src="/assets/img/chest.svg" ></div>
                                                        <h2 class="ta-c mb-0 mt-0">Enable notifications to receive a super reward!</h2>
                                                        <p style="margin-bottom: 20px;">You'll receive exclusive prizes, game reminders and game news.</p>`,
                          buttons: {
                            cancel: {
                              title: "Not now",
                              fn: basicModal.close
                            },
                            action: {
                              title: "Enable notifications",
                              fn: () => {
                                OneSignal.on(
                                  "subscriptionChange",
                                  isSubscribed => {
                                    if (isSubscribed) {
                                      // TODO: show loader
                                      OneSignal.getUserId(playerId => {
                                        fetch(
                                          `/api/notification-enabled?userId=${userId}`,
                                          {
                                            method: "post",
                                            headers: {
                                              Authorization:
                                                token && `Bearer ${token}`,
                                              "Content-Type": "application/json"
                                            },
                                            body: JSON.stringify({
                                              playerId
                                            })
                                          }
                                        )
                                          .then(checkStatus)
                                          .then(r => r.json())
                                          .then(({ prize, message }) => {
                                            if (
                                              prize &&
                                              prize.name === "Golden Ticket"
                                            ) {
                                              this.props.onRewardClaim &&
                                                this.props.onRewardClaim({
                                                  goldenTickets: 1,
                                                  tickets: 0
                                                });
                                              this.forceUpdate();
                                            }
                                            basicModal.show({
                                              body:
                                                (prize
                                                  ? `
                                                                                            <div class="reward-container ta-c block-center"><div class="reward-background"></div><img class="reward-image" src="${
                                                                                              prize.image
                                                                                            }"></div>
                                                                                            <h2 class="ta-c mt-0 mb-0">You received a ${
                                                                                              prize.name
                                                                                            }!</h2>`
                                                  : "") +
                                                `<p style="margin-bottom: 20px;">${message}</p>`,
                                              buttons: {
                                                action: {
                                                  title: "OK",
                                                  fn: () => {
                                                    basicModal.close(true);
                                                  }
                                                }
                                              }
                                            });
                                          });
                                      });
                                    }
                                  }
                                );
                                OneSignal.push(
                                  OneSignal.registerForPushNotifications
                                );
                              }
                            }
                          }
                        });
                      } else basicModal.close();
                    }
                  }
                }
              });
              this.props.onRewardClaim && this.props.onRewardClaim(reward);
              this.setState({
                ...this.state,
                loading: false,
                success: true,
                error: false,
                claimedRewards: [
                  ...this.state.claimedRewards,
                  { day: { number: getDayFromIsoString(reward.claimedAt) } }
                ]
              });
            });
          });
        })
        .catch(({ response }) => {
          response.json().then(response => {
            basicModal.show({
              body: `<h2 class="ta-c">${response.message}</h2>`,
              buttons: {
                action: {
                  fn: basicModal.close
                }
              }
            });
            this.setState({
              ...this.state,
              loading: false,
              success: false,
              error: true
            });
          });
        });
    });
  }

  render(props: CalendarProps, state: CalendarState) {
    const today = new Date();
    return (
      <div>
        <h2 class="mt-0 row space-between">
          <span>Daily Rewards</span>
          <div class="row">
            <Loader
              loading={state.loading}
              error={state.error}
              success={state.success}
            />
            <span class="ml-8">
              <TicketCounter
                goldenTickets={props.summerData.goldenTickets}
                tickets={props.summerData.tickets}
              />
            </span>
          </div>
        </h2>
        <div class="month">
          {daysInMonth(today.getFullYear(), today.getMonth()).map(week => (
            <div class="week">
              {week.days.map(day => {
                const attrs = {};
                const isClaimed =
                  state.claimedRewards &&
                  state.claimedRewards.find(
                    reward => reward.day.number === day.number
                  );
                const isToday = day.number === today.getDate();
                const isActive = isToday && !isClaimed;
                const imagePath = isClaimed
                  ? "/assets/img/success.svg"
                  : isActive
                    ? "/assets/img/warning.svg"
                    : "";
                if (isActive)
                  attrs["data-balloon"] = "Click to claim today's reward";
                return (
                  <div
                    {...attrs}
                    class={`day ${isToday && "day--today"} ${isActive &&
                      "day--active"} ${isClaimed && "day--claimed"}`}
                    onClick={
                      isToday && !isClaimed
                        ? this.claimDailyReward.bind(this)
                        : () => {}
                    }
                  >
                    <span class="day-number">{day.number}</span>
                    {imagePath && (
                      <img
                        class={`day-icon ${isActive &&
                          "animated infinite tada"}`}
                        src={imagePath}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }
}
