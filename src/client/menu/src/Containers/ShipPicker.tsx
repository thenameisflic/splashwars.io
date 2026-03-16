import { h, Component } from "preact";
import { connect } from "preact-redux";
import { Ship } from "../../../../../config/ships";
import ShipPickerComponent from "../Components/ShipPicker";

interface ShipPickerState {}

interface ShipPickerProps {
  currentShip: Ship;
}

class ShipPicker extends Component<ShipPickerProps, ShipPickerState> {
  state = {
    isPickerVisible: false
  };

  onRequestTogglePicker() {
    this.setState({ isPickerVisible: !this.state.isPickerVisible });
  }

  render() {
    const { currentShip } = this.props;
    const { isPickerVisible } = this.state;
    return (
      <ShipPickerComponent
        currentShip={currentShip}
        isPickerVisible={isPickerVisible}
        onRequestTogglePicker={this.onRequestTogglePicker.bind(this)}
      />
    );
  }
}

export default ShipPicker;
