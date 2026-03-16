import { h, Component } from "preact";
import { Post } from "../../Api/Posts";
import { State as AuthState } from "../../Store/Reducers/Auth";
import { format } from "date-fns";
import { ClientLoginStatus } from "../../../../../shared/enums";
import { GameConfig } from "../../../../../../game-config";
import Rewards from "../../Containers/Rewards";

interface StationComponentProps {
  loadingPosts: boolean;
  posts: Post[];
  auth: AuthState;
  onRequestSignup: () => any;
  onRequestLogout: () => any;
}

const getLevelBarWidth = ({
  level,
  experience
}: {
  level: number;
  experience: number;
}): number => {
  if (level + 1 === GameConfig.userEvolution.length) return 100;
  const nextLevel = GameConfig.userEvolution[level + 1];
  return experience / nextLevel.experience * 100;
};

export default ({
  posts,
  loadingPosts,
  auth,
  onRequestSignup,
  onRequestLogout
}: StationComponentProps) => (
  <div class="d-flex">
    <div class="div-station-sm" >
      {auth.loading && (
        <div>
          <div class="loader-bg" style="height: 48px; width: 290px;" />
          <div class="loader-bg mt-1" style="height: 33px; width: 130px;" />
          <div class="loader-bg mt-1" style="height: 30px; width: 330px" />
          <a href="javascript:;" onClick={onRequestLogout}>
            refresh
          </a>
        </div>
      )}
      {(auth.status === ClientLoginStatus.LOGGED_IN ||
        auth.status === ClientLoginStatus.ANONYMOUS) && (
        <div>
          <h1 class="h1-sm">
            {auth.status === ClientLoginStatus.LOGGED_IN
              ? auth.user.auth
                ? auth.user.auth.username
                : "-"
              : auth.user.settings
                ? auth.user.settings.name
                : "-"}
          </h1>
          <h3 class="h3-sm">Level {auth.user.level + 1}</h3>
          <div class="progress progress-lg position-relative">
            <h4 
              class="inverse-color h4-sm"
              style="position: absolute; left: 8px; top: 8px;"
            >
              {auth.user.level + 1 === GameConfig.userEvolution.length
                ? "MAX"
                : `${auth.user.experience}XP / ${
                    GameConfig.userEvolution[auth.user.level].experience
                  }XP`}
            </h4>
            <div
              style={{
                width:
                  getLevelBarWidth({
                    level: auth.user.level,
                    experience: auth.user.experience
                  }) + "%"
              }}
              class="progress-bar progress-bar-lg"
            />
          </div>
        </div>
      )}
      {auth.status === ClientLoginStatus.LOGGED_IN && (
        <a class="mt-1" href="javascript:;" onClick={onRequestLogout}>
          logout
        </a>
      )}
      {auth.status === ClientLoginStatus.ANONYMOUS && (
        <div>
          <h3 class="text-danger mt-4 h3-sm">
            You'll lose your progress if you close the game.
          </h3>
          <button class="btn btn-primary btn-lg" onClick={onRequestSignup}>
            <a class="btn-station-sm">
            Create an account to save
            </a>
          </button>
        </div>
      )}

      {!auth.loading &&
        auth.status === ClientLoginStatus.UNKNOWN && (
          <div>
            <h1 class="h1-sm">There was an error retrieving your account.</h1>
            <button class="mt-1 btn btn-primary" onClick={onRequestLogout}>
              Refresh
            </button>
          </div>
        )}
      {!auth.loading &&
        auth.status === ClientLoginStatus.LOGGED_IN && <Rewards />}
    </div>
    <div class="ml-5">
      <h5 class="h5-sm">Latest Game Updates</h5>
      <div class="overflow-auto" style="max-height: 480px;">
        {loadingPosts &&
          [0, 1, 2, 3].map(p => (
            <div class="mt-2">
              <div class="loader-bg" style="height: 33px; width: 280px;" />
              <div class="loader-bg mt-1" style="height: 19px; width: 90px;" />
              <div class="loader-bg mt-1" style="height: 44px; width: 400px;" />
              <hr />
            </div>
          ))}
        {posts.map(p => (
          <div class="mt-2">
            <h3 class="h3-sm">{p.title}</h3>
            <h6 class="h6-sm">{format(p.createdAt, "MMMM Do, YYYY")}</h6>
            <p class="p-sm">{p.excerpt}</p>
            <hr />
          </div>
        ))}
      </div>
    </div>
  </div>
);
