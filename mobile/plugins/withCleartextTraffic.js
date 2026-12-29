const { withAndroidManifest, AndroidConfig } = require("expo/config-plugins")

/** Allow (or forbid) plain-http API servers in the Android build. */
module.exports = function withCleartextTraffic(config, { enabled }) {
  return withAndroidManifest(config, (c) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(c.modResults)
    app.$["android:usesCleartextTraffic"] = String(Boolean(enabled))
    return c
  })
}
