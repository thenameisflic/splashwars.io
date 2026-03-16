export interface State {
  currentRouteName: string;
}

const initialState: State = {
  currentRouteName: "STATION"
};

export default function(state = initialState, action): State {
  switch (action.type) {
    case "CHANGE_ROUTE_REQUEST":
      return { ...state, currentRouteName: action.routeName };
    default:
      return state;
  }
}
