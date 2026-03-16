import { h, Component } from "preact";
import Arsenal from "../Containers/Arsenal";
import { Weapon } from "../../../../../config/weapons";

interface WeaponPickerProps {
  currentWeapon: Weapon;
  isPickerVisible: boolean;
  onRequestTogglePicker: () => any;
}

export default ({
  currentWeapon,
  isPickerVisible,
  onRequestTogglePicker
}: WeaponPickerProps) => (
  <div class="indent-1 d-flex flex-column position-relative">
    <h6>WEAPON</h6>
    <div class="div-show-weaponship border d-flex align-items-center "
      
    >
      <img class="show-weaponship"
        src={currentWeapon.image}
      />
    </div>
    <h5 class="mt-1 text-center">{currentWeapon.name}</h5>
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
          <Arsenal onAfterActivateWeapon={onRequestTogglePicker} />
        </div>
      </div>
    )}
  </div>
);
