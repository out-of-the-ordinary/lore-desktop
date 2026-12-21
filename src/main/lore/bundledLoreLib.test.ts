// SPDX-FileCopyrightText: 2026 Epic Games, Inc.
// SPDX-License-Identifier: MIT

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { bundledLoreLibPath } from "./bundledLoreLib";

const { BUNDLED_LIB_NAMES } = await vi.importActual<{
  BUNDLED_LIB_NAMES: Record<string, string>;
}>("../../../scripts/lib/loreLib.cjs");

describe("the bundled Lore library", () => {
  let resources: string;
  let bundled: string;

  beforeEach(() => {
    resources = mkdtempSync(join(tmpdir(), "lore-resources-"));
    bundled = join(resources, "lore-lib", BUNDLED_LIB_NAMES[process.platform]);
    vi.stubGlobal("process", {
      ...process,
      resourcesPath: resources,
      env: {},
    });
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    rmSync(resources, { recursive: true, force: true });
  });

  function install(): void {
    mkdirSync(join(resources, "lore-lib"));
    writeFileSync(bundled, "");
  }

  it("is absent from an installation packaged without one", async () => {
    expect(bundledLoreLibPath()).toBeUndefined();

    await import("./loreLibEnv");

    expect(process.env.LORE_LIB_PATH).toBeUndefined();
  });

  it("is what the SDK is told to load", async () => {
    install();

    await import("./loreLibEnv");

    expect(process.env.LORE_LIB_PATH).toBe(bundled);
  });

  it("gives way to a LORE_LIB_PATH the user set", async () => {
    install();
    process.env.LORE_LIB_PATH = "mine";

    await import("./loreLibEnv");

    expect(process.env.LORE_LIB_PATH).toBe("mine");
  });
});
