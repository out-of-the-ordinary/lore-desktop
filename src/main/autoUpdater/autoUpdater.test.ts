// SPDX-FileCopyrightText: 2026 Epic Games, Inc.
// SPDX-License-Identifier: MIT

import log from "electron-log";
import { describe, expect, it, vi } from "vitest";

import { checkForUpdates, initAutoUpdater } from "./autoUpdater";

import type { BrowserWindow } from "electron";
import type { Logger } from "electron-updater";

const { fakeAutoUpdater, bundledLoreLibPath } = vi.hoisted(() => ({
  bundledLoreLibPath: vi.fn<() => string | undefined>(),
  fakeAutoUpdater: {
    on: vi.fn(),
    checkForUpdates: vi.fn(),
    disableWebInstaller: false,
    logger: null as unknown,
  },
}));

vi.mock("../lore/bundledLoreLib", () => ({ bundledLoreLibPath }));
vi.mock("electron-updater", () => ({ autoUpdater: fakeAutoUpdater }));
vi.mock("electron-log", () => ({
  default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

describe("initAutoUpdater", () => {
  it("disables the web installer, which the app does not publish", () => {
    initAutoUpdater({} as BrowserWindow);

    expect(fakeAutoUpdater.disableWebInstaller).toBe(true);
  });

  it("logs the differential download fallback as a warning", () => {
    initAutoUpdater({} as BrowserWindow);
    const message =
      "Cannot download differentially, fallback to full download: size mismatch";

    (fakeAutoUpdater.logger as Logger).error(message);

    expect(log.warn).toHaveBeenCalledWith(message);
    expect(log.error).not.toHaveBeenCalled();
  });
});

describe("checkForUpdates", () => {
  it("asks the update feed", async () => {
    bundledLoreLibPath.mockReturnValue(undefined);

    await checkForUpdates();

    expect(fakeAutoUpdater.checkForUpdates).toHaveBeenCalledOnce();
  });

  it("leaves the feed alone in a build with a bundled Lore library", async () => {
    fakeAutoUpdater.checkForUpdates.mockClear();
    initAutoUpdater({ isDestroyed: () => true } as BrowserWindow);
    bundledLoreLibPath.mockReturnValue("/resources/lore-lib/lore.dll");

    await checkForUpdates();

    expect(fakeAutoUpdater.checkForUpdates).not.toHaveBeenCalled();
  });
});
