import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isAuthorizationForced, isUserAllowed } from "../metricsAccess.js";

const superUser = { username: "admin", role: { role: "super_user" } };
const scrapeUser = { username: "prometheus", role: { role: "metrics_reader" } };
const setting = (value) => ({ value });

describe("isAuthorizationForced", () => {
  it("is on when the row is missing", () => {
    assert.equal(isAuthorizationForced(undefined), true);
    assert.equal(isAuthorizationForced(null), true);
  });

  it("is on when the row has a null value", () => {
    assert.equal(isAuthorizationForced(setting(null)), true);
  });

  it("follows a stored boolean", () => {
    assert.equal(isAuthorizationForced(setting(true)), true);
    assert.equal(isAuthorizationForced(setting(false)), false);
  });
});

describe("isUserAllowed", () => {
  for (const [name, record] of [
    ["the row is missing", undefined],
    ["the row has a null value", setting(null)],
    ["the list is empty", setting([])],
    ["the value is not a list", setting("prometheus")],
  ]) {
    it(`requires a super_user when ${name}`, () => {
      assert.equal(isUserAllowed(superUser, record), true);
      assert.equal(isUserAllowed(scrapeUser, record), false);
      assert.equal(isUserAllowed(undefined, record), false);
    });
  }

  it("admits only listed users when the list is not empty", () => {
    const allowedUsers = setting(["prometheus"]);
    assert.equal(isUserAllowed(scrapeUser, allowedUsers), true);
    assert.equal(isUserAllowed({ username: "other" }, allowedUsers), false);
    assert.equal(isUserAllowed(superUser, allowedUsers), false);
    assert.equal(isUserAllowed(undefined, allowedUsers), false);
  });
});
