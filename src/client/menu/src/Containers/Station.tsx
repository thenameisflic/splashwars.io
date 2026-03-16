import { h, Component, ComponentProps } from "preact";
import { connect } from "preact-redux";
import StationComponent from "../Components/Station/Station";
import { State } from "../Store/Reducers";
import { State as PostsState } from "../Store/Reducers/Posts";
import { State as AuthState } from "../Store/Reducers/Auth";
import * as Posts from "../Api/Posts";

interface StationProps extends ComponentProps<any> {
  posts: PostsState;
  auth: AuthState;
  onRequestSignup: (auth: AuthState) => any;
  onRequestLogout: () => any;
}

interface StationState {
  loadingPosts: boolean;
  posts: Posts.Post[];
  errorLoadingPosts: boolean;
}

class Station extends Component<StationProps, StationState> {
  state = {
    loadingPosts: false,
    posts: [] as Posts.Post[],
    errorLoadingPosts: false
  };

  render() {
    const posts = this.props.posts.data;
    const loadingPosts = this.props.posts.loading;
    const { auth, onRequestSignup } = this.props;
    return (
      <StationComponent
        posts={posts}
        loadingPosts={loadingPosts}
        auth={auth}
        onRequestSignup={() => this.props.onRequestSignup(auth)}
        onRequestLogout={() => this.props.onRequestLogout()}
      />
    );
  }
}

const mapStateToProps = ({ posts, auth }: State) => ({ posts, auth });
const mapDispatchToProps = dispatch => ({
  onRequestSignup: auth => dispatch({ type: "SIGNUP_REQUEST", auth }),
  onRequestLogout: () => dispatch({ type: "LOGOUT_REQUEST" })
});

export default connect(mapStateToProps, mapDispatchToProps)(Station as any);
