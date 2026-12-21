// SPDX-FileCopyrightText: 2026 Epic Games, Inc.
// SPDX-License-Identifier: MIT

// Points @lore-vcs/sdk at the bundled library. The SDK reads LORE_LIB_PATH once,
// when it is first loaded, so this has to run before any import of it: it is a
// build entry of its own (electron.vite.config.ts), imported first by index.ts.
// Child processes that load the SDK inherit the variable.

import { bundledLoreLibPath } from "./bundledLoreLib";

const bundled = bundledLoreLibPath();
if (bundled) process.env.LORE_LIB_PATH ??= bundled;
