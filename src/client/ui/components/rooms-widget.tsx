import { h, render, Component } from "preact";
import { GameConfig } from "../../../../game-config";

export default ({ currentRoomName, onRequestEnterRoom }) => (
  <div>
    <h2>Game Modes</h2>
    <div>
      {GameConfig.rooms.map(room => (
        <div class="row space-between align-items-center mt-8">
          <h3
            class="m-0"
            style={{
              color: currentRoomName === room.name ? "#0be881" : "inherit"
            }}
          >
            {room.label}
          </h3>
          <div class="row align-items-center">
            {currentRoomName === room.name ? (
              <h3 class="m-0" style={{ color: "#0be881" }}>
                Playing
              </h3>
            ) : (
              <a
                href="javascript:;"
                class="row align-items-center button ml-8"
                onClick={() => onRequestEnterRoom(room.name)}
              >
                {getIcon()}
                <span class="ml-4">Play</span>
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const getIcon = () => (
  <img src="data:image/svg+xml;utf8;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iaXNvLTg4NTktMSI/Pgo8IS0tIEdlbmVyYXRvcjogQWRvYmUgSWxsdXN0cmF0b3IgMTYuMC4wLCBTVkcgRXhwb3J0IFBsdWctSW4gLiBTVkcgVmVyc2lvbjogNi4wMCBCdWlsZCAwKSAgLS0+CjwhRE9DVFlQRSBzdmcgUFVCTElDICItLy9XM0MvL0RURCBTVkcgMS4xLy9FTiIgImh0dHA6Ly93d3cudzMub3JnL0dyYXBoaWNzL1NWRy8xLjEvRFREL3N2ZzExLmR0ZCI+CjxzdmcgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayIgdmVyc2lvbj0iMS4xIiBpZD0iQ2FwYV8xIiB4PSIwcHgiIHk9IjBweCIgd2lkdGg9IjI0cHgiIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAwIDUxMiA1MTIiIHN0eWxlPSJlbmFibGUtYmFja2dyb3VuZDpuZXcgMCAwIDUxMiA1MTI7IiB4bWw6c3BhY2U9InByZXNlcnZlIj4KPGc+Cgk8cGF0aCBkPSJNMTc2LDI1NkgxNnYtNjRoMTYwdi02NGw5Niw5NmwtOTYsOTZWMjU2eiBNNDk2LDB2NDE2bC0xOTIsOTZ2LTk2SDExMlYyODhoMzJ2OTZoMTYwVjk2bDEyOC02NEgxNDR2MTI4aC0zMlYwSDQ5NnoiIGZpbGw9IiNGRkZGRkYiLz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8Zz4KPC9nPgo8L3N2Zz4K" />
);
