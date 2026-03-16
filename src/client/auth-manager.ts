import { GameConfig } from "../../game-config";
import { checkStatus } from "../shared/utils";
import { User } from "../shared/entities";
import { ClientLoginStatus, ApiAccountError } from "../shared/enums";
const basicModal = require("./vendor/basicmodal");
const alertify = require("alertify.js");

let process = null;

const socialPlayButtons = `<button onclick='window.open("${
  process ? (<any>process).env.SERVER_HOST : "https://splashwars.io"
}/api/auth/facebook/login","_blank","height=800,width=600, status=yes,toolbar=no,menubar=no,location=no");' class="btn btn-2 btn-2fb mt-0">Play with Facebook</button>`;

interface CheckLoginStatusResponse {
  status: ClientLoginStatus;
  token?: string;
  userId: string;
}

export class AuthManager {
  static url = "";
  static me(): Promise<User> {
    return new Promise((resolve, reject) => {
      AuthManager.checkLoginStatus()
        .then(response => {
          const token = response.token;
          fetch(AuthManager.url + `/api/account/me?userId=${response.userId}`, {
            method: "get",
            headers: {
              "Content-Type": "application/json",
              Authorization: token ? `Bearer ${token}` : ""
            }
          })
            .then(checkStatus)
            .then(r => r.json())
            .then(r => {
              resolve(r);
            })
            .catch(err => {
              console.error(err);
              reject(err);
            });
        })
        .catch(err => {
          console.error(err);
          reject(err);
        });
    });
  }

  static checkLoginStatus(): Promise<CheckLoginStatusResponse> {
    return new Promise((resolve, reject) => {
      const token = localStorage.getItem("token");
      const userId = sessionStorage.getItem("userId");
      if (token)
        resolve(<CheckLoginStatusResponse>{
          status: ClientLoginStatus.LOGGED_IN,
          token,
          userId
        });
      else
        resolve(<CheckLoginStatusResponse>{
          status: ClientLoginStatus.ANONYMOUS,
          userId
        });
    });
  }

  static setupPopupLoginSuccess(
    onLoginSuccess: Function,
    opts = { currentUserId: "" }
  ) {
    (<any>window).popupLoginSuccess = ({ user, token }) => {
      basicModal.close();
      const userAuth = { ...user.auth };
      if (!userAuth.username) {
        let suggestedUsername = "";
        if (user.settings) {
          suggestedUsername = user.settings.name || "";
        }
        basicModal.show({
          body: `
                        <img src="${
                          user.auth.avatarUrl
                        }" style="width: 50px; height: 50px; border-radius: 50%;">
                        <h1>Hello, ${user.auth.realName}!</h1>
                        <h2>Please, choose an username for your account.</h2>
                        <input class="basicModal__text" type="text" placeholder="username" name="username" value="${suggestedUsername}">
                    `,
          class: basicModal.THEME.small,
          closable: false,
          buttons: {
            action: {
              title: "OK",
              fn: data => {
                if (
                  data.username.length < GameConfig.auth.usernameMinLength ||
                  data.username.length > GameConfig.auth.usernameMaxLength
                ) {
                  basicModal.error("username");
                  AuthManager.logWarning(
                    `Your username must have between ${
                      GameConfig.auth.usernameMinLength
                    } and ${GameConfig.auth.usernameMaxLength} characters.`
                  );
                  return false;
                }
                showLoader();
                fetch(AuthManager.url + "/api/account/username", {
                  method: "post",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                  },
                  body: JSON.stringify({
                    username: data.username
                  })
                })
                  .then(checkStatus)
                  .then(r => r.json())
                  .then(({ user, token }) => {
                    localStorage.setItem("token", token);
                    hideLoader();
                    basicModal.close(true);
                    onLoginSuccess({ user, token });
                  })
                  .catch(err => {
                    if (err.response.status === 500) {
                      AuthManager.logError(
                        "There was an error submitting your request. Please, refresh the page and try again."
                      );
                      hideLoader();
                    } else {
                      err.response.json().then(response => {
                        basicModal.error("username");
                        AuthManager.logError(response.message);
                      });
                    }
                  });
                return false;
              }
            }
          }
        });
      } else {
        localStorage.setItem("token", token);
        onLoginSuccess({ user, token });
      }
    };
  }

  static signup(opts = { currentUserId: "" }) {
    return new Promise((resolve, reject) => {
      AuthManager.setupPopupLoginSuccess(resolve, opts);
      basicModal.show({
        body: `
                    ${socialPlayButtons.replace(
                      "/api/auth/facebook/login",
                      "/api/auth/facebook/login?userId=" + opts.currentUserId
                    )}
                    <hr class="hr-or"></hr>
                    <input class="basicModal__text" type="text" placeholder="username" name="username">
                    <input class="basicModal__text" type="email" placeholder="email" name="email">
                    <input class="basicModal__text" type="password" placeholder="password" name="password">
                `,
        class: basicModal.THEME.small,
        buttons: {
          cancel: {
            title: "Got an account?",
            fn: () => {
              AuthManager.login(opts).then(resolve, reject);
            }
          },
          action: {
            title: "Signup",
            fn: data => {
              if (
                data.username.length < GameConfig.auth.usernameMinLength ||
                data.username.length > GameConfig.auth.usernameMaxLength
              ) {
                basicModal.error("username");
                AuthManager.logWarning(
                  `Your username must have between ${
                    GameConfig.auth.usernameMinLength
                  } and ${GameConfig.auth.usernameMaxLength} characters.`
                );
                return false;
              }
              if (!GameConfig.auth.emailRegex.test(data.email)) {
                basicModal.error("email");
                AuthManager.logWarning("The email you informed is not valid.");
                return false;
              }
              if (
                data.password.length < GameConfig.auth.passwordMinLength ||
                data.password.length > GameConfig.auth.passwordMaxLength
              ) {
                basicModal.error("password");
                AuthManager.logWarning(
                  `Your password must have between ${
                    GameConfig.auth.passwordMinLength
                  } and ${GameConfig.auth.passwordMaxLength} characters.`
                );
                return false;
              }
              fetch(AuthManager.url + "/api/auth/local/signup", {
                method: "post",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify({ ...data, userId: opts.currentUserId })
              })
                .then(checkStatus)
                .then(r => r.json())
                .then(({ user, token }) => {
                  localStorage.setItem("token", token);
                  resolve({ user, token });
                  basicModal.close(true);
                })
                .catch(err => {
                  err.response.json().then(resp => {
                    if (
                      resp.error === ApiAccountError.EMAIL_TAKEN ||
                      resp.error === ApiAccountError.INVALID_EMAIL
                    )
                      basicModal.error("email");
                    else if (
                      resp.error === ApiAccountError.USERNAME_TAKEN ||
                      resp.error === ApiAccountError.INVALID_USERNAME
                    )
                      basicModal.error("username");
                    else if (resp.error === ApiAccountError.INVALID_PASSWORD)
                      basicModal.error("password");
                    else basicModal.error();
                    AuthManager.logError(resp.message);
                  });
                });
              return false;
            }
          }
        }
      });
    });
  }

  static login(opts = { currentUserId: "" }) {
    return new Promise((resolve, reject) => {
      AuthManager.setupPopupLoginSuccess(resolve, opts);
      basicModal.show({
        body: `
                    ${socialPlayButtons.replace(
                      "/api/auth/facebook/login",
                      "/api/auth/facebook/login?userId=" + opts.currentUserId
                    )}
                    <hr class="hr-or"></hr>
                    <h2 class="ta-c mt-12 mb-0">Login</h2>
                    <input class="basicModal__text" type="text" placeholder="username" name="username">
                    <input class="basicModal__text" type="password" placeholder="password" name="password">
                    <a class="signupBtn" href="javascript:void(0)" style="margin-top: 12px; display: block;">don't have an account? signup now!</a>
                    `,
        class: basicModal.THEME.small,
        closable: true,
        buttons: {
          cancel: {
            class: basicModal.THEME.xclose,
            fn: basicModal.close
          },
          action: {
            title: "Login & Play",
            fn: data => {
              if (
                data.username.length < GameConfig.auth.usernameMinLength ||
                data.username.length > GameConfig.auth.usernameMaxLength
              ) {
                basicModal.error("username");
                AuthManager.logWarning(
                  `Your username must have between ${
                    GameConfig.auth.usernameMinLength
                  } and ${GameConfig.auth.usernameMaxLength} characters.`
                );
                return false;
              } else if (
                data.password.length < GameConfig.auth.passwordMinLength ||
                data.password.length > GameConfig.auth.passwordMaxLength
              ) {
                basicModal.error("password");
                AuthManager.logWarning(
                  `Your password must have between ${
                    GameConfig.auth.passwordMinLength
                  } and ${GameConfig.auth.passwordMaxLength} characters.`
                );
                return false;
              }

              showLoader();

              fetch(AuthManager.url + "/api/auth/local/login", {
                method: "post",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify({
                  username: data.username,
                  password: data.password
                })
              })
                .then(checkStatus)
                .then(r => r.json())
                .then(({ user, token }) => {
                  localStorage.setItem("token", token);
                  resolve({ user, token });
                  hideLoader();
                  basicModal.close();
                })
                .catch(err => {
                  err.response.json().then(resp => {
                    if (resp.error === ApiAccountError.INVALID_USERNAME)
                      basicModal.error("username");
                    else if (resp.error === ApiAccountError.INVALID_PASSWORD)
                      basicModal.error("password");
                    else basicModal.error();
                    AuthManager.logError(resp.message);
                  });
                });

              return false;
            }
          }
        }
      });
      setTimeout(() => {
        const signupBtns = Array.from(<NodeListOf<
          HTMLAnchorElement
        >>document.querySelectorAll(".signupBtn"));
        signupBtns.forEach(btn => {
          btn.onclick = () => {
            AuthManager.signup().then(({ user, token }) => {
              localStorage.setItem("token", token);
              resolve({ user, token });
            }, reject);
          };
        });
      }, 1000);
    });
  }

  static logSuccess(message: string) {
    return AuthManager.log("/assets/img/success.svg", message);
  }

  static logWarning(message: string) {
    return AuthManager.log("/assets/img/warning.svg", message);
  }

  static logError(message: string) {
    return AuthManager.log("/assets/img/warning-danger.svg", message);
  }

  private static log(imgPath: string, message: string) {
    alertify
      .logPosition("bottom center")
      .log(
        `<div class="row"><img src="${imgPath}" style="width: 24px; height: 24px;"><span style="margin-left: 4px; line-height: 24px;">${message}</span></div>`
      );
  }

  static logout() {
    return new Promise((resolve, reject) => {
      basicModal.show({
        body: "<p>Are you sure?</p>",
        class: basicModal.THEME.small,
        closable: true,
        buttons: {
          cancel: {
            title: "Cancel",
            fn: basicModal.close
          },
          action: {
            title: "Procceed",
            fn: () => {
              localStorage.removeItem("token");
              sessionStorage.removeItem("userId");
              window.location.reload();
            }
          }
        }
      });
    });
  }
}

function showLoader() {
  // TODO: create a custom loader
}

function hideLoader() {}
