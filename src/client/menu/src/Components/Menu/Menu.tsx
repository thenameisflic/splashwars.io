import { h, Component } from "preact";
import { Route } from "../../Containers/Menu";
import { State as AuthState, LocalSettings } from "../../Store/Reducers/Auth";
import { State as GarageState } from "../../Store/Reducers/Garage";
import { GameConfig } from "../../../../../../game-config";
import { Ship } from "../../../../../../config/ships";
import { Weapon } from "../../../../../../config/weapons";
import { ClientLoginStatus } from "../../../../../shared/enums";
import { getUnlockedTitles, includes } from "../../../../../shared/utils";
import "../../../../styles/index.css";
import "./index.css";
import ShipPicker from "../../Containers/ShipPicker";
import WeaponPicker from "../../Containers/WeaponPicker";
import Gold from "../../Containers/Gold";


const getShip = (shipId, ships): Ship =>
  ships
    .filter(s => s.craftableId)
    .map(ship => ({
      ...GameConfig.ships.find(
        s => ship.craftableId === s.crafting.craftableId
      ),
      _id: ship._id
    }))
    .find(ship => ship._id === shipId) || GameConfig.ships[0];
const getWeapon = (weaponId, weapons): Weapon =>
  weapons.find(weapon => weapon.id === weaponId) || GameConfig.weapons[0];

interface MenuComponentProps {
  currentRoute: Route;
  routes: Route[];
  onRequestReplaceRoute: (route: Route) => any;
  auth: AuthState;
  garage: GarageState;
  onRequestRespawn: () => any;
  onRequestUpdateSettings: (settings: Partial<LocalSettings>) => any;
}

export default ({
  currentRoute,
  routes,
  onRequestReplaceRoute,
  auth,
  garage,
  onRequestRespawn,
  onRequestUpdateSettings
}: MenuComponentProps) => (
  <div class="d-flex align-items-start">
    <div class={(currentRoute.name === "Factory" || currentRoute.name === "Garage" ) && self.innerWidth < 1200? "menu-container-large d-flex flex-column col" : 'menu-container d-flex flex-column col' } >
      <div class="route-title d-flex px-3 py-2 justify-content-space-between">
        <h3 class="h3 d-flex align-items-center h3-sm">
          {currentRoute.name.toUpperCase()}
        </h3>
        {!auth.loading &&
          auth.status !== ClientLoginStatus.UNKNOWN && (
            <div style="position: relative;">
              <Gold gold={auth.user.gold || 0} />
            </div>
          )}
      </div>
      <div class="d-flex">
        <div class={(currentRoute.name === "Factory" || currentRoute.name === "Garage" )&& self.innerWidth < 1200?"route-container col pl-3" : 'route-container d-flex col pl-3' }>
          <div class={(currentRoute.name === "Factory" || currentRoute.name === "Garage" ) && self.innerWidth < 1200?"col py-2 menu-content-large" : 'col py-2 menu-content' } role="menu-content" >
            {currentRoute.component}
          </div>
          <div class={(currentRoute.name === "Factory" || currentRoute.name === "Garage" ) && self.innerWidth < 1200? "route-link-container-large d-flex" : 'route-link-container d-flex flex-column' }>
            {routes.map(r => (
              <a
                onClick={() => onRequestReplaceRoute(r)}
                href="javascript:;"
                class={
                  "route-link border-top-0 "+ (self.innerWidth > 1200?"border-right-0 py-3 px-5 " : "") +
                  (r.name === currentRoute.name ? "route-link-active" : "")
                }
              >
                {r.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>{ ((currentRoute.name !== "Factory" && currentRoute.name !== "Garage" ) || self.innerWidth > 1200)  &&
    <div class="start-game-container ml-3 px-3 py-2" >
      <div class="d-flex">
        <ShipPicker
          currentShip={getShip(auth.localSettings.shipId, garage.ships)}
        />
        <div class="ml-3">
          <WeaponPicker
            currentWeapon={getWeapon(
              auth.localSettings.weaponId,
              GameConfig.weapons
            )}
          />
        </div>
      </div>

      <div class="d-flex mt-2">
        <span class="col">Title</span>
        <select class="w-sm"
          onChange={(evt: any) =>
            onRequestUpdateSettings({ titleId: parseInt(evt.target.value) })
          }
        >
          {auth.status === ClientLoginStatus.LOGGED_IN ||
          auth.status === ClientLoginStatus.ANONYMOUS ? (
            GameConfig.titles.map(t => (
              <option 
                key={String(t.id)}
                disabled={!includes(getUnlockedTitles(auth.user), t)}
                checked={auth.localSettings.titleId === t.id}
                value={String(t.id)}
              >
              
                {t.name}
                
              </option>
            ))
          ) : (
            <option />
          )}
        </select>
      </div>

      <div class="d-flex mt-1">
        <span class="col">Team</span>
        <select class="w-sm"
          onChange={(evt: any) =>
            onRequestUpdateSettings({ team: parseInt(evt.target.value) })
          }
        >
          {GameConfig.teams.map((team, idx) => (
            <option
              key={String(idx)}
              value={String(idx)}
              checked={auth.localSettings.team === idx}
            >
              {idx === 0 ? "Random" : team.name}
            </option>
          ))}
        </select>
      </div>

      <div
        class={
          "input input--hoshi mt-0 mx-0 " +
          (auth.localSettings.name ? "input--filled" : "")
        }
      >
        <input
          class="input__field input__field--hoshi"
          id="usernameInput"
          type="text"
          name="username"
          value={auth.localSettings.name}
          required={true}
          onInput={(evt: any) =>
            onRequestUpdateSettings({ name: evt.target.value })
          }
        />
        <label
          class="input__label input__label--hoshi input__label--hoshi-color-1"
          for="usernameInput"
        >
          <span class="input__label-content input__label-content--hoshi">
            Your username
          </span>
        </label>
      </div>

      <button
        class="w-100 mt-2 mb-2 btn btn-primary btn-lg"
        onClick={onRequestRespawn}
      >
        Play
      </button>
    </div>}
  </div>
);
