import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isMetricsReadAllowed } from "../metricsAccess.js";

const superUser = { username: "admin", role: { role: "super_user" } };
const scrapeUser = { username: "prometheus", role: { role: "metrics_reader" } };
const setting = (value) => ({ value });

describe("isMetricsReadAllowed", () => {
  describe("with no settings rows", () => {
    it("admits a super_user", () => {
      assert.equal(isMetricsReadAllowed(superUser, undefined, undefined), true);
    });

    it("refuses any other user", () => {
      assert.equal(
        isMetricsReadAllowed(scrapeUser, undefined, undefined),
        false,
      );
    });

    it("refuses an unauthenticated request", () => {
      assert.equal(isMetricsReadAllowed(undefined, undefined, undefined), false);
      assert.equal(isMetricsReadAllowed(null, null, null), false);
    });
  });

  it("treats a row with a null value as missing", () => {
    assert.equal(
      isMetricsReadAllowed(scrapeUser, setting(null), setting(null)),
      false,
    );
    assert.equal(
      isMetricsReadAllowed(superUser, setting(null), setting(null)),
      true,
    );
  });

  it("applies allowedUsers when only the forceAuthorization row is missing", () => {
    const allowedUsers = setting(["prometheus"]);
    assert.equal(isMetricsReadAllowed(scrapeUser, undefined, allowedUsers), true);
    assert.equal(isMetricsReadAllowed(superUser, undefined, allowedUsers), false);
    assert.equal(isMetricsReadAllowed(undefined, undefined, allowedUsers), false);
  });

  it("requires a super_user when only the allowedUsers row is missing", () => {
    assert.equal(
      isMetricsReadAllowed(scrapeUser, setting(true), undefined),
      false,
    );
    assert.equal(isMetricsReadAllowed(superUser, setting(true), undefined), true);
  });

  it("admits everyone when forceAuthorization is false", () => {
    assert.equal(
      isMetricsReadAllowed(undefined, setting(false), undefined),
      true,
    );
    assert.equal(
      isMetricsReadAllowed(scrapeUser, setting(false), setting([])),
      true,
    );
  });

  it("admits only listed users when allowedUsers is set", () => {
    const allowedUsers = setting(["prometheus"]);
    assert.equal(
      isMetricsReadAllowed(scrapeUser, setting(true), allowedUsers),
      true,
    );
    assert.equal(
      isMetricsReadAllowed({ username: "other" }, setting(true), allowedUsers),
      false,
    );
    assert.equal(
      isMetricsReadAllowed(undefined, setting(true), allowedUsers),
      false,
    );
  });

  it("requires a super_user when allowedUsers is empty", () => {
    assert.equal(
      isMetricsReadAllowed(scrapeUser, setting(true), setting([])),
      false,
    );
    assert.equal(
      isMetricsReadAllowed(superUser, setting(true), setting([])),
      true,
    );
  });
});
