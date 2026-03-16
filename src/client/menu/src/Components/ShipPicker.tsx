import { h, Component } from "preact";
import { Ship } from "../../../../../config/ships";
import GarageInventory from "../Containers/GarageInventory";

interface ShipPickerProps {
  currentShip: Ship;
  isPickerVisible: boolean;
  onRequestTogglePicker: () => any;
}

export default ({
  currentShip,
  isPickerVisible,
  onRequestTogglePicker
}: ShipPickerProps) => (
  <div class="d-flex flex-column position-relative">
    <h6>SHIP</h6>
    <div 
      class="div-show-weaponship border d-flex align-items-center justify-content-center"
      
    >
      <img class="show-weaponship"
        
        src={currentShip.image}
      />
    </div>
    <h5 class="mt-1 text-center">{currentShip.name}</h5>
    <a
      class="w-100 btn btn-link mt-0"
      href="javascript:;"
      onClick={onRequestTogglePicker}
    >
      Change
    </a>
    {isPickerVisible && (
      <div class="position-absolute">
        <div class="overlay" onClick={onRequestTogglePicker} />
        <div class="popup popup-left px-3 py-2">
          <a class="popup-close" onClick={onRequestTogglePicker}>
            &times;
          </a>
          <GarageInventory  />
        </div>
      </div>
    )}
  </div>
);
