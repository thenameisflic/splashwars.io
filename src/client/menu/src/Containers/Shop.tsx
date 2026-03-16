import { h, Component } from "preact";
import { connect } from "preact-redux";
import { State as AuthState } from "../Store/Reducers/Auth";
import ShopComponent from "../Components/Shop/Shop";
import { AuthManager } from "../../../auth-manager";
import { checkStatus } from "../../../../shared/utils";
import { ClientLoginStatus } from "../../../../shared/enums";
import swal from "sweetalert2";
import { GameConfig } from "../../../../../game-config";

interface ShopProps {
  auth: AuthState;
  onRequestUpdateUser: (user) => any;
}

class Shop extends Component<ShopProps, {}> {
  async onRequestBuy(itemName: string) {
    const auth = this.props.auth;
    if (auth.status !== ClientLoginStatus.UNKNOWN) {
      const userId = auth.userId;
      const token =
        auth.status === ClientLoginStatus.LOGGED_IN ? auth.token : "";
      this.setState({ ...this.state, savingChanges: true });
      try {
        const response = await fetch(`/api/buy/${itemName}?userId=${userId}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token && `Bearer ${token}`
          }
        })
          .then(checkStatus)
          .then(r => r.json());

        const item = GameConfig.shop.find(i => i.name === itemName);
        if (auth.user.gold && auth.user.summer && item) {
          switch (item.name) {
            case "ticket":
              this.props.onRequestUpdateUser({
                ...auth.user,
                gold: auth.user.gold - item.price,
                summer: {
                  tickets: auth.user.summer.tickets + 1,
                  goldenTickets: auth.user.summer.goldenTickets
                }
              });
              break;
            case "golden-ticket":
              this.props.onRequestUpdateUser({
                ...auth.user,
                gold: auth.user.gold - item.price,
                summer: {
                  goldenTickets: auth.user.summer.goldenTickets + 1,
                  tickets: auth.user.summer.tickets
                }
              });
              break;
          }
          swal("You obtained a " + item.label + ".");
        }
      } catch ({ response }) {
        const { message } = await response.json();
        console.log("ERRO");
        swal("An error occurred.", message, "error");
      }
    }
  }

  render() {
    const gold =
      this.props.auth.status !== ClientLoginStatus.UNKNOWN
        ? this.props.auth.user.gold || 0
        : 0;
    return (
      <ShopComponent
        onRequestBuy={itemName => this.onRequestBuy(itemName)}
        gold={gold}
      />
    );
  }
}

const mapStateToProps = state => ({ auth: state.auth });
const mapDispatchToProps = dispatch => ({
  onRequestUpdateUser: user => dispatch({ type: "UPDATE_USER", user })
});
export default connect(mapStateToProps, mapDispatchToProps)(Shop as any);
