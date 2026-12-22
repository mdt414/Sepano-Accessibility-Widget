import { getCookie, setCookie } from "./utils/cookies";

export function saveStorageData(key: string, value: unknown) {
    const jsonValue = JSON.stringify(value);

    try {
        localStorage.setItem(key, jsonValue);
    } catch {
        // localStorage can be blocked (privacy modes, sandboxed iframes): fall back to a cookie.
        setCookie(key, jsonValue, 365);
    }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- parsed JSON is validated by the caller
export function getStorageData(key: string): any {
    let data: string | null;

    try {
        data = localStorage.getItem(key);
    } catch {
        data = getCookie(key);
    }

    if (!data) {
        return {};
    }

    try {
        return JSON.parse(data);
    } catch {
        return {};
    }
}
