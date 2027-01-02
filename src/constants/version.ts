export const APP_VERSION =
  typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.10";

export const BUILD_DATE =
  typeof __BUILD_DATE__ !== "undefined"
    ? __BUILD_DATE__
    : new Date().toISOString();

export const APP_NAME = "DS & Algo Interactive";

export const REPO_URL = "https://github.com/vivekgautham/ds-algo-interactive";
