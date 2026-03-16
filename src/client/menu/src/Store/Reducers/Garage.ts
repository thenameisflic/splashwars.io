import { Ship } from "../../Api/Garage";
import { CraftableStatus } from "../../../../../shared/enums";

export interface State {
  ships: Ship[];
  loading: boolean;
}

const initialState: State = {
  ships: [],
  loading: false
};

export default (state = initialState, action: any): State => {
  switch (action.type) {
    case "LOAD_GARAGE_REQUEST":
      return { ...state, loading: true };
    case "LOAD_GARAGE_SUCCESS":
      return { ...state, ships: action.ships };
    case "LOAD_GARAGE_FINISH":
      return { ...state, loading: false };
    case "DISCARD_SHIP_SUCCESS":
      return {
        ...state,
        ships: state.ships.filter(
          s =>
            s.status === CraftableStatus.DONE ? s._id !== action.ship._id : true
        )
      };
    default:
      return state;
  }
};
