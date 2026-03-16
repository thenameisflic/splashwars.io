import { h, Component } from "preact";
import { connect } from "preact-redux";
import { Weapon } from "../../../../../config/weapons";
import WeaponPickerComponent from "../Components/WeaponPicker";

interface WeaponPickerState {}

interface WeaponPickerProps {
  currentWeapon: Weapon;
}

class WeaponPicker extends Component<WeaponPickerProps, WeaponPickerState> {
  state = {
    isPickerVisible: false
  };

  onRequestTogglePicker() {
    this.setState({ isPickerVisible: !this.state.isPickerVisible });
  }

  render() {
    const { currentWeapon } = this.props;
    const { isPickerVisible } = this.state;
    return (
      <WeaponPickerComponent
        currentWeapon={currentWeapon}
        isPickerVisible={isPickerVisible}
        onRequestTogglePicker={this.onRequestTogglePicker.bind(this)}
      />
    );
  }
}

export default WeaponPicker;
