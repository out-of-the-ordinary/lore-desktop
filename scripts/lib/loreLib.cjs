// SPDX-FileCopyrightText: 2026 Epic Games, Inc.
// SPDX-License-Identifier: MIT

// Packaging support for shipping a self-built Lore library instead of the one
// in the @lore-vcs/sdk platform package.

const { readFileSync } = require("node:fs");

// Layout written by `lore-stamp` (lore-base/src/version.rs in the Lore repo):
// the marker, then the NUL-padded build name.
const STAMP_MARKER = "lore-build-version-slot/v1:8e41f";
const STAMP_BUILD_CAPACITY = 96;

const DEFAULT_BUILD_PREFIX = "ooto-main-";

// Must match the names in src/main/lore/bundledLoreLib.ts.
const BUNDLED_LIB_NAMES = {
  win32: "lore.dll",
  linux: "liblore.so",
  darwin: "liblore.dylib",
};

/** The build name stamped into a Lore library; "" if it was never stamped. */
function readBuildName(libraryPath) {
  const bytes = readFileSync(libraryPath);
  const slot = bytes.indexOf(STAMP_MARKER);
  if (slot === -1 || bytes.indexOf(STAMP_MARKER, slot + 1) !== -1) {
    throw new Error(
      `${libraryPath} is not a Lore library with a single version slot`
    );
  }
  const start = slot + STAMP_MARKER.length;
  const field = bytes.subarray(start, start + STAMP_BUILD_CAPACITY);
  const end = field.indexOf(0);
  return field.toString("utf8", 0, end === -1 ? field.length : end);
}

// Failing here keeps an unstamped or foreign library out of an installer: a
// server with a minimum client build would refuse every request it makes.
function verifyLoreLib(libraryPath, prefix = DEFAULT_BUILD_PREFIX) {
  const build = readBuildName(libraryPath);
  const number = build.startsWith(prefix) ? build.slice(prefix.length) : "";
  if (!/^\d+$/.test(number)) {
    throw new Error(
      `${libraryPath} is stamped "${build || "local"}", expected ${prefix}<number>`
    );
  }
  return build;
}

// The SDK reads and writes the library's structs by layout, so the two must come
// from the same lore.h. An SDK generated for a fork build names that build after
// the "+" of its version; one from the registry names none and never matches.
function verifySdkMatches(build, sdkVersion) {
  const sdkBuild = sdkVersion.split("+")[1];
  if (sdkBuild !== build) {
    throw new Error(
      `@lore-vcs/sdk ${sdkVersion} was not generated for the Lore library ${build}`
    );
  }
}

module.exports = {
  BUNDLED_LIB_NAMES,
  DEFAULT_BUILD_PREFIX,
  readBuildName,
  verifyLoreLib,
  verifySdkMatches,
};
