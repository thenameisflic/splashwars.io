import { h, Component } from "preact";
import { connect } from "preact-redux";
import ArsenalComponent from "../Components/Arsenal/Arsenal";
import { GameConfig } from "../../../../../game-config";
import { ClientLoginStatus } from "../../../../shared/enums";
import { State as AuthState } from "../Store/Reducers/Auth";

const mapStateToProps = ({ auth }: { auth: AuthState }) => {
  const localSettings = auth.localSettings;
  const currentWeapon =
    GameConfig.weapons.find(weapon => weapon.id === localSettings.weaponId) ||
    GameConfig.weapons[0];
  let availableWeapons = [currentWeapon];
  if (
    auth.status === ClientLoginStatus.LOGGED_IN ||
    auth.status === ClientLoginStatus.ANONYMOUS
  ) {
    const user = auth.user;
    availableWeapons = GameConfig.weapons.filter(w => user.level >= w.minLevel);
  }

  return { currentWeapon, weapons: GameConfig.weapons, availableWeapons };
};

const mapDispatchToProps = dispatch => ({
  onRequestActivateWeapon: weapon =>
    dispatch({
      type: "UPDATE_SETTINGS_REQUEST",
      settings: { weaponId: weapon.id }
    })
});

export default connect(mapStateToProps, mapDispatchToProps)(ArsenalComponent);
