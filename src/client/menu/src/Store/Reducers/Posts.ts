import { Post } from "../../Api/Posts";

export interface State {
  data: Post[];
  loading: boolean;
  error: Error | null;
}

const initialState: State = {
  data: [],
  loading: false,
  error: null
};

export default (state = initialState, action: any): State => {
  switch (action.type) {
    case "LOAD_POSTS_REQUEST":
      return {
        ...state,
        loading: true,
        error: null
      };
    case "LOAD_POSTS_SUCCESS":
      return {
        ...state,
        data: action.posts
      };
    case "LOAD_POSTS_FINISH":
      return {
        ...state,
        loading: false
      };
    default:
      return state;
  }
};
