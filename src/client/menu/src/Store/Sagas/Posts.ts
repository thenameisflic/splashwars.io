import { all, call, put, takeLatest } from "redux-saga/effects";
import * as Posts from "../../Api/Posts";

function* loadPosts(action: any): IterableIterator<any> {
  try {
    const posts = yield call(Posts.findAll);
    yield put({ type: "LOAD_POSTS_SUCCESS", posts });
  } catch (error) {
    yield put({ type: "LOAD_POSTS_FAIL", error });
  }
  yield put({ type: "LOAD_POSTS_FINISH" });
}

export default function* roomSagas() {
  yield all([takeLatest("LOAD_POSTS_REQUEST", loadPosts)]);
}
