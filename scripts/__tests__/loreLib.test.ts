// SPDX-FileCopyrightText: 2026 Epic Games, Inc.
// SPDX-License-Identifier: MIT

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { verifyLoreLib, verifySdkMatches } =
  createRequire(__filename)("../lib/loreLib.cjs");

const MARKER = "lore-build-version-slot/v1:8e41f";

function slot(build: string): Buffer {
  const field = Buffer.alloc(96);
  field.write(build);
  return Buffer.concat([Buffer.from(MARKER), field]);
}

describe("verifyLoreLib", () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "lore-lib-"));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  function library(...parts: Buffer[]): string {
    const path = join(dir, "lore.dll");
    writeFileSync(path, Buffer.concat([Buffer.from("code"), ...parts]));
    return path;
  }

  it("returns the build name of a fork build", () => {
    expect(verifyLoreLib(library(slot("ooto-main-6")))).toBe("ooto-main-6");
  });

  it("accepts another prefix when asked to", () => {
    expect(verifyLoreLib(library(slot("studio-12")), "studio-")).toBe(
      "studio-12"
    );
  });

  it.each(["", "0.16.0", "ooto-main-", "ooto-main-6-dirty"])(
    "rejects the build name %j",
    (build) => {
      expect(() => verifyLoreLib(library(slot(build)))).toThrow("expected");
    }
  );

  it("rejects a file without a version slot", () => {
    expect(() => verifyLoreLib(library())).toThrow("single version slot");
  });

  it("rejects a file with two version slots", () => {
    const path = library(slot("ooto-main-6"), slot("ooto-main-6"));
    expect(() => verifyLoreLib(path)).toThrow("single version slot");
  });
});

describe("verifySdkMatches", () => {
  it("accepts the SDK generated for the library's build", () => {
    expect(() =>
      verifySdkMatches("ooto-main-7", "0.16.2+ooto-main-7")
    ).not.toThrow();
  });

  it.each(["0.16.0", "0.16.2+ooto-main-6"])("rejects SDK %s", (version) => {
    expect(() => verifySdkMatches("ooto-main-7", version)).toThrow(
      "was not generated for"
    );
  });
});
