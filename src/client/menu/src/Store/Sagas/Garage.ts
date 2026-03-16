import { all, call, put, takeLatest } from "redux-saga/effects";
import * as Garage from "../../Api/Garage";
import { ClientLoginStatus } from "../../../../../shared/enums";
import {
  showConfirm,
  showModal
} from "../../../../components/renderers/ui-menu-renderer";

function* loadGarage({ token, userId }: any): IterableIterator<any> {
  try {
    const ships = yield call(Garage.load, { token, userId });
    yield put({ type: "LOAD_GARAGE_SUCCESS", ships });
  } catch (error) {
    yield put({ type: "LOAD_GARAGE_FAIL", error });
  }
  yield put({ type: "LOAD_GARAGE_FINISH" });
}

function* discardShip({ token, ship }: any): IterableIterator<any> {
  const resp = yield call(
    showConfirm,
    "This action is irreversible.",
    "Do you really want to discard this ship?",
    "help-danger"
  );
  if (resp) {
    try {
      yield call(Garage.discard, { token, ship });
      yield put({ type: "DISCARD_SHIP_SUCCESS", ship });
    } catch (err) {
      const { message } = yield call(err.response.json);
      showModal("An error has occurred.", message);
    }
  }
}

export default function* roomSagas() {
  yield all([
    takeLatest("LOAD_GARAGE_REQUEST", loadGarage),
    takeLatest("DISCARD_SHIP_REQUEST", discardShip),
    takeLatest("CRAFT_SHIP_SUCCESS", loadGarage)
  ]);
}
