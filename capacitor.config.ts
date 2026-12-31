import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.writely.app",
  appName: "Writely",
  webDir: "out",
  plugins: {
    SystemBars: {
      // The app always has a light background, so use dark status bar icons.
      style: "LIGHT",
    },
  },
};

export default config;
