export const auth = {
  usernameMinLength: 4,
  usernameMaxLength: 30,
  passwordMinLength: 6,
  passwordMaxLength: 24,
  facebookIdLength: 24,
  usernameRegex: /^[a-zA-Z0-9_]+$/,
  emailRegex: /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
};
