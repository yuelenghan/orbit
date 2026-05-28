import config from "../config/app.yml";

export async function login(username, password) {
  return { username, password, issuer: config.auth.issuer };
}

export async function refreshToken(token) {
  return { token, refreshed: true };
}
