import type { ExpoConfig } from "expo/config"

// Set at build time, e.g. EXPO_PUBLIC_API_URL=https://school.example.com
// When it is empty the login screen asks for the server address instead.
const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? ""

// Plain http is allowed only in builds that are not pinned to an https server.
const allowHttp = !apiUrl.startsWith("https://")

const config: ExpoConfig = {
  name: "ClassKit",
  slug: "classkit-student",
  scheme: "classkit",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  ios: {
    bundleIdentifier: process.env.IOS_BUNDLE_ID ?? "com.classkit.student",
    buildNumber: "1",
    // Apple rejects icons with transparency, so iOS has its own opaque one.
    icon: "./assets/icon-ios.png",
    supportsTablet: false,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      NSAppTransportSecurity: { NSAllowsArbitraryLoads: allowHttp, NSAllowsLocalNetworking: allowHttp },
      ...(allowHttp && { NSLocalNetworkUsageDescription: "Connect to your school's server on this Wi-Fi network." }),
    },
  },
  android: {
    package: process.env.ANDROID_PACKAGE ?? "com.classkit.student",
    versionCode: 1,
    adaptiveIcon: { foregroundImage: "./assets/adaptive-icon.png", backgroundColor: "#0058db" },
    // Only the camera is needed (homework photos).
    blockedPermissions: ["android.permission.RECORD_AUDIO", "android.permission.SYSTEM_ALERT_WINDOW"],
  },
  web: { favicon: "./assets/favicon.png", bundler: "metro" },
  plugins: [
    "expo-router",
    ["expo-secure-store", { faceIDPermission: false }],
    [
      "expo-splash-screen",
      { image: "./assets/icon.png", imageWidth: 140, backgroundColor: "#ffffff" },
    ],
    [
      "expo-image-picker",
      {
        photosPermission: "Choose photos of your homework to submit.",
        cameraPermission: "Take photos of your homework to submit it.", microphonePermission: false,
      },
    ],
    ["./plugins/withCleartextTraffic.js", { enabled: allowHttp }],
  ],
}

export default config
