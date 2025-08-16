/** @type {import('@capacitor/cli').Config} */
const config = {
  appId: "com.example.capclubhouse",
  appName: "CapClubhouse",
  webDir: "dist",
  server: {
    androidScheme: "http",
    iosScheme: "http",
    cleartext: true,
  },
};

module.exports = config;
