import { all, call, put, takeLatest } from "redux-saga/effects";
import store from "../";
import swal from "sweetalert2";
import * as Storage from "../../Api/Storage";
import { ClientLoginStatus } from "../../../../../shared/enums";

function* discardItem(action: any): IterableIterator<any> {
  try {
    const { value } = yield call(<any>swal, {
      title: `Discard ${action.item.name}?`,
      text: "This action is irreversible.",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#e74c3c"
    });
    if (value) {
      const { auth } = store.getState();
      const userId =
        auth.status === ClientLoginStatus.LOGGED_IN ||
        auth.status === ClientLoginStatus.ANONYMOUS
          ? auth.userId
          : "";
      const token =
        auth.status === ClientLoginStatus.LOGGED_IN ? auth.token : "";
      const { collectibles } = yield call(Storage.discard, {
        itemIndex: action.index,
        userId,
        token
      });
      yield put({ type: "DISCARD_ITEM_SUCCESS", collectibles });
    }
  } catch (error) {
    yield put({ type: "DISCARD_ITEM_FAIL", error });
  }
  yield put({ type: "DISCARD_ITEM_FINISH" });
}

export default function* roomSagas() {
  yield all([takeLatest("DISCARD_ITEM_REQUEST", discardItem)]);
}
