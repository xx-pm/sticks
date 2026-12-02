import { disable, enable, isEnabled } from "@tauri-apps/plugin-autostart";

export const isLaunchAtLoginEnabled = isEnabled;

export async function setLaunchAtLogin(on: boolean): Promise<void> {
  await (on ? enable() : disable());
}
