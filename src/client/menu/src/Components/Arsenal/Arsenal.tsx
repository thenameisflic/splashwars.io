import { h, Component } from "preact";
import { Weapon } from "../../../../../../config/weapons";
import { includes } from "../../../../../shared/utils";

interface ArsenalProps {
  weapons: Weapon[];
  currentWeapon: Weapon;
  availableWeapons: Weapon[];
  onRequestActivateWeapon: (weapon: Weapon) => any;
  onAfterActivateWeapon?: (weapon: Weapon) => any;
}

export default ({
  weapons,
  currentWeapon,
  availableWeapons,
  onRequestActivateWeapon,
  onAfterActivateWeapon
}: ArsenalProps) => (
  <div id="arsenal-container" >
  <div class="d-flex">
    {weapons.map(weapon => (
      <div
        class={
          "arsenal-container d-flex flex-column border px-1 py-1 mr-2 " +
          (weapon.id === currentWeapon.id
            ? "bg-color"
            : includes(availableWeapons, weapon)
              ? "bg2-color"
              : "bg-disabled-color")
        }
      >
        <img src={weapon.image} class="arsenal-img" />
        <h5
          class={
            "h5 text-center mt-2 " +
            (weapon.id === currentWeapon.id ? "text-color" : "inverse-color")
          }
        >
          {weapon.name}
        </h5>
        {includes(availableWeapons, weapon) &&
          (weapon.id === currentWeapon.id ? (
            <button disabled class="mt-1 btn btn-link">
              Activated
            </button>
          ) : (
            <button
              class="mt-1 btn btn-primary"
              onClick={() => {
                onRequestActivateWeapon(weapon);
                onAfterActivateWeapon && onAfterActivateWeapon(weapon);
              }}
            >
              Activate
            </button>
          ))}
        {!includes(availableWeapons, weapon) && (
          <button disabled class="mt-1 btn btn-primary">
            Level {weapon.minLevel + 1}
          </button>
        )}
      </div>
    ))}
  </div>
  </div>
);
