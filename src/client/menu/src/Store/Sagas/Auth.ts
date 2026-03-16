import { all, call, put, takeLatest } from "redux-saga/effects";
import { AuthManager } from "../../../../auth-manager";
import { ClientLoginStatus } from "../../../../../shared/enums";

function* loadLoginStatus(action: any): IterableIterator<any> {
  try {
    const { status, userId, token } = yield call(AuthManager.checkLoginStatus);
    if (status === ClientLoginStatus.ANONYMOUS) {
      const user = yield call(AuthManager.me);
      yield put({
        type: "LOAD_USER_SUCCESS",
        status,
        userId,
        user
      });

      yield put({ type: "LOAD_GARAGE_REQUEST", userId: user._id, token });
    } else if (status === ClientLoginStatus.LOGGED_IN) {
      const user = yield call(AuthManager.me);
      yield put({
        type: "LOAD_USER_SUCCESS",
        status,
        userId,
        token,
        user
      });
      yield put({ type: "LOAD_GARAGE_REQUEST", userId: user._id, token });
    } else yield put({ type: "LOAD_USER_SUCCESS", status });
  } catch (error) {
    console.error(error);
    yield put({ type: "LOAD_USER_FAIL", error });
  }
  yield put({ type: "LOAD_USER_FINISH" });
}

function* signup(action: any): IterableIterator<any> {
  try {
    const { user, token } = yield call(AuthManager.signup, {
      currentUserId: action.auth.userId || ""
    });
    yield put({ type: "SIGNUP_SUCCESS", user, token });
    yield put({ type: "LOAD_USER_REQUEST" });
  } catch (error) {
    console.error(error);
    yield put({ type: "SIGNUP_FAIL", error });
  }
  yield put({ type: "SIGNUP_FINISH" });
}

function* logout(action: any): IterableIterator<any> {
  AuthManager.logout();
}

export default function* roomSagas() {
  yield all([
    takeLatest("LOAD_USER_REQUEST", loadLoginStatus),
    takeLatest("SIGNUP_REQUEST", signup),
    takeLatest("LOGOUT_REQUEST", logout)
  ]);
}
