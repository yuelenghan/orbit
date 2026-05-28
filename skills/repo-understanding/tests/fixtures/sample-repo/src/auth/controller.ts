import { login, refreshToken } from "./service";

export async function loginController(req, res) {
  const result = await login(req.body.username, req.body.password);
  res.json(result);
}

export async function refreshController(req, res) {
  const result = await refreshToken(req.body.refreshToken);
  res.json(result);
}
