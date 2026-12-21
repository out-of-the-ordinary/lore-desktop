// SPDX-FileCopyrightText: 2026 Epic Games, Inc.
// SPDX-License-Identifier: MIT

import { existsSync } from "node:fs";
import { join } from "node:path";

// Must match the names in scripts/lib/loreLib.cjs.
const BUNDLED_LIB_NAMES: Partial<Record<NodeJS.Platform, string>> = {
  win32: "lore.dll",
  linux: "liblore.so",
  darwin: "liblore.dylib",
};

/**
 * The Lore library this installation was packaged with (LORE_BUNDLE_LIB), or
 * undefined when it uses the one from @lore-vcs/sdk.
 */
export function bundledLoreLibPath(): string | undefined {
  const name = BUNDLED_LIB_NAMES[process.platform];
  // Undefined outside Electron, as in unit tests.
  if (!name || !process.resourcesPath) return undefined;
  const path = join(process.resourcesPath, "lore-lib", name);
  return existsSync(path) ? path : undefined;
}
