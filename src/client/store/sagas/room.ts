import { all, call, put, takeLatest } from "redux-saga/effects";
import * as Actions from "../actions";

function* updateURL(action: Actions.SetRoomName) {
  try {
    window.history.replaceState({}, "", `/room/${action.roomName}`);
  } catch (error) {}
}

export default function* roomSagas() {
  yield all([takeLatest(Actions.SET_ROOM, updateURL)]);
}
