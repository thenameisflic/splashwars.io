import { createStore, applyMiddleware } from "redux";
import createSagaMiddleware from "redux-saga";

import reducers, { State } from "./Reducers";
import PostSagas from "./Sagas/Posts";
import AuthSagas from "./Sagas/Auth";
import StorageSagas from "./Sagas/Storage";
import GarageSagas from "./Sagas/Garage";

const sagaMiddleware = createSagaMiddleware();
export default createStore<State>(
  reducers,
  (<any>window).__REDUX_DEVTOOLS_EXTENSION__ &&
    (<any>window).__REDUX_DEVTOOLS_EXTENSION__(),
  applyMiddleware(sagaMiddleware)
);

sagaMiddleware.run(PostSagas);
sagaMiddleware.run(AuthSagas);
sagaMiddleware.run(StorageSagas);
sagaMiddleware.run(GarageSagas);
