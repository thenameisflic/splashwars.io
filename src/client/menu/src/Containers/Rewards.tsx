import { h, Component } from "preact";
import { connect } from "preact-redux";
import RewardsComponents from "../Components/Rewards";
import { State as AuthState } from "../Store/Reducers/Auth";
import { ClientLoginStatus } from "../../../../shared/enums";
import swal from "sweetalert2";
import { checkStatus } from "../../../../shared/utils";
const basicModal = require("../../../vendor/basicmodal");

interface RewardsProps {
  auth: AuthState;
  onRequestUpdateUser: () => any;
}

interface RewardsState {
  isRewardAvailable: boolean;
}

class Rewards extends Component<RewardsProps, RewardsState> {
  state = { isRewardAvailable: true };
  async componentDidMount() {
    const auth = this.props.auth;
    if (auth.status !== ClientLoginStatus.UNKNOWN) {
      const token =
        auth.status === ClientLoginStatus.LOGGED_IN
          ? "Bearer " + auth.token
          : "";
      const userId = auth.userId;
      const response = await fetch("/api/calendar?userId=" + userId, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: token
        }
      })
        .then(checkStatus)
        .then(r => r.json());

      console.log(response);

      const extractDay = function(date) {
        var parts = {};
        parts = date.split("-");
        var day = parts[2].split("T");
        return parseInt(day[0]);
      };

      response.rewards.forEach(element => {
        const claimedDay = extractDay(element.claimedAt);
        const toDate = new Date();
        if (claimedDay === toDate.getDate()) {
          this.setState({ isRewardAvailable: false });
        }
      });
    }
  }

  async onRequestClaimReward() {
    const auth = this.props.auth;
    if (auth.status !== ClientLoginStatus.UNKNOWN) {
      const token =
        auth.status === ClientLoginStatus.LOGGED_IN
          ? "Bearer " + auth.token
          : "";
      const userId = auth.userId;
      try {
        const response = await fetch("/api/calendar/claim?userId=" + userId, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token
          }
        })
          .then(checkStatus)
          .then(r => r.json());
        basicModal.show({
          body: `<h2 class="ta-c">Your rewards:</h2>
                                <h4 class="ta-c"><img src="/assets/img/golden-ticket.svg"> Golden Ticket x${
                                  response.goldenTickets
                                }</h4>
                                <h4 class="ta-c"><img src="/assets/img/ticket.svg"> Ticket x${
                                  response.tickets
                                }</h4>`,
          buttons: {
            action: {
              fn: basicModal.close
            }
          }
        });
        this.setState({ isRewardAvailable: false });
        this.props.onRequestUpdateUser();
      } catch (err) {
        if (err.response) {
          const message = (await err.response.json()).message;
          swal("An error ocurred.", message, "error");
        } else {
          swal(
            "An unknown error occurred.",
            "Please try refreshing the page. If the error persists, contact the developer.",
            "error"
          );
          throw err;
        }
      }
    } else {
      swal(
        "We can't find your account.",
        "Please try refreshing the page.",
        "error"
      );
    }
  }
  render() {
    const isRewardAvailable = this.state.isRewardAvailable;
    const auth = this.props.auth;
    const name =
      auth.status !== ClientLoginStatus.UNKNOWN
        ? auth.localSettings.name
        : "unknown";
    return (
      <RewardsComponents
        message={
          isRewardAvailable
            ? "Collect your daily tickets!"
            : "Come back tomorrow for more tickets!"
        }
        onRequestClaimReward={() => this.onRequestClaimReward()}
        isRewardAvailable={isRewardAvailable}
      />
    );
  }
}

const mapStateToProps = ({ auth }) => ({ auth });
const mapDispatchToProps = dispatch => ({
  onRequestUpdateUser: () => dispatch({type: "LOAD_USER_REQUEST"})
})
export default connect(mapStateToProps, mapDispatchToProps)(Rewards as any);
