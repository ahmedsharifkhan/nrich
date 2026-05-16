export async function register() {
    // Node.js 22+ exposes localStorage as a built-in global, but it requires
    // --localstorage-file to work. Without it, methods like getItem are undefined.
    // Replace the broken stub with a safe no-op so SSR never throws.
    const g = globalThis as any;
    if (g.localStorage && typeof g.localStorage.getItem !== "function") {
        g.localStorage = {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
            clear: () => {},
            key: () => null,
            get length() { return 0; },
        };
    }
}
