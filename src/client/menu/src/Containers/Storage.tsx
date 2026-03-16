import { h, Component } from "preact";
import { connect } from "preact-redux";
import StorageComponent from "../Components/Storage/Storage";
import { GameConfig } from "../../../../../game-config";
import { State as AuthState } from "../Store/Reducers/Auth";
import { ClientLoginStatus } from "../../../../shared/enums";
import { Item } from "../../../../../config/items";

const mapStateToProps = ({ auth }: { auth: AuthState }) => {
  let inventory = [] as Item[];
  if (
    auth.status === ClientLoginStatus.ANONYMOUS ||
    auth.status === ClientLoginStatus.LOGGED_IN
  ) {
    const collectibles = auth.user.collectibles || [];
    inventory = collectibles
      .map(collectible =>
        GameConfig.items.find(c => String(c.id) === String(collectible))
      )
      .filter(c => c) as Item[];
  }
  return {
    inventory,
    inventorySpace: GameConfig.inventory.availableSlots
  };
};

const mapDispatchToProps = dispatch => ({
  onRequestDiscard: ({ item, index }: { item: Item; index: number }) =>
    dispatch({ type: "DISCARD_ITEM_REQUEST", index, item })
});

export default connect(mapStateToProps, mapDispatchToProps)(StorageComponent);
