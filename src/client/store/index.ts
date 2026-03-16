import { createStore, combineReducers, applyMiddleware } from "redux";
import room, { RoomState } from "./reducers/room";
import createSagaMiddleware from "redux-saga";

import roomSagas from "./sagas/room";

export interface ClientStoreState {
  room: RoomState
}

const reducer = combineReducers<ClientStoreState>({room});
const sagaMiddleware = createSagaMiddleware();
const store = createStore(reducer, applyMiddleware(sagaMiddleware));

sagaMiddleware.run(roomSagas);

export default store;
