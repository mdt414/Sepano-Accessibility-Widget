export function getCookie(name: string): string {
    const prefix = `${encodeURIComponent(name)}=`;

    for (const part of document.cookie.split(";")) {
        const cookie = part.trim();

        if (cookie.startsWith(prefix)) {
            try {
                return decodeURIComponent(cookie.substring(prefix.length));
            } catch {
                return "";
            }
        }
    }

    return "";
}

export function setCookie(name: string, value: string, days = 365) {
    const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();

    // Secure on HTTPS pages, so the cookie is never sent over plain HTTP.
    const secure = location.protocol === "https:" ? ";Secure" : "";

    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)};expires=${expires};path=/;SameSite=Lax${secure}`;
}
