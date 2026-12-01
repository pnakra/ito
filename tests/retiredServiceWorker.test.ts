import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");

async function activate(failListing = false, pendingNavigation = false) {
  const scope = "https://isthisok.app/";
  const deleted: string[] = [];
  const navigated: string[] = [];
  let unregistered = false;
  const handlers: Record<string, (event: { waitUntil: (promise: Promise<void>) => void }) => void> = {};
  runInNewContext(source, {
    self: {
      addEventListener: (type: string, handler: typeof handlers[string]) => { handlers[type] = handler; },
      skipWaiting: async () => {},
      registration: { scope, unregister: async () => { unregistered = true; } },
      clients: {
        claim: async () => {},
        matchAll: async () => [{ url: `${scope}welcome`, navigate: async (url: string) => {
          navigated.push(url);
          if (pendingNavigation) await new Promise<void>(() => {});
        } }],
      },
    },
    caches: {
      keys: async () => {
        if (failListing) throw new Error("Cache unavailable");
        return [`workbox-precache-v2-${scope}`, `workbox-runtime-${scope}`, "firebase-messaging", "partner-data", "workbox-precache-v2-https://other.example/"];
      },
      delete: async (name: string) => { deleted.push(name); return true; },
    },
  });
  let completion = Promise.resolve();
  handlers.activate({ waitUntil: (promise) => { completion = promise; } });
  await completion.catch(() => {});
  return { deleted, navigated, unregistered };
}

describe("retired offline worker", () => {
  test("clears only the old app-shell caches and reloads the current page", async () => {
    const result = await activate();
    expect(result.deleted).toEqual([
      "workbox-precache-v2-https://isthisok.app/",
      "workbox-runtime-https://isthisok.app/",
    ]);
    expect(result.navigated).toEqual(["https://isthisok.app/welcome"]);
    expect(result.unregistered).toBe(true);
  });

  test("unregisters even when cache cleanup fails", async () => {
    expect((await activate(true)).unregistered).toBe(true);
  });

  test("finishes activation without waiting for a page navigation that needs activation to finish", async () => {
    expect((await activate(false, true)).unregistered).toBe(true);
  }, 1000);
});