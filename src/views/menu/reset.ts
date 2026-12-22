import { saveUserSettings, userSettings } from "@/globals/userSettings";
import runAccessibility from "./runAccessibility";
import { refreshMenu } from "./menu";

export default function reset() {
    userSettings.states = {};
    runAccessibility();
    refreshMenu();

    saveUserSettings();
}
