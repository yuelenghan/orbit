import { login, refreshToken } from "../../src/auth/service";

test("login returns auth issuer", async () => {
  const result = await login("demo", "secret");
  expect(result.issuer).toBe("sample-auth");
});

test("refresh token marks payload as refreshed", async () => {
  const result = await refreshToken("abc");
  expect(result.refreshed).toBe(true);
});
