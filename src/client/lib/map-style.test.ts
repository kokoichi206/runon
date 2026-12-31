import { afterEach, expect, it, vi } from "vitest";

import { mapStyle } from "@/client/lib/map-style";

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each([
  ["dark", "dark_all"],
  ["light", "light_all"],
] as const)("%s の全タイルに CARTO のキーを 1 つのパラメーターとして渡す", (theme, variant) => {
  vi.stubEnv("NEXT_PUBLIC_CARTO_BASEMAPS_KEY", "test+value&extra");
  const { sources } = mapStyle(theme);
  expect(sources.carto).toMatchObject({
    tiles: ["a", "b", "c", "d"].map(
      (host) =>
        `https://${host}.basemaps.cartocdn.com/${variant}/{z}/{x}/{y}.png?key=test%2Bvalue%26extra`
    ),
  });
});

it("未設定時は空のキーや undefined を送らない", () => {
  vi.stubEnv("NEXT_PUBLIC_CARTO_BASEMAPS_KEY", undefined);
  expect(mapStyle("dark").sources.carto).toMatchObject({
    tiles: expect.arrayContaining(["https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"]),
  });
});

it("衛星写真には CARTO のキーを送らない", () => {
  vi.stubEnv("NEXT_PUBLIC_CARTO_BASEMAPS_KEY", "test");
  expect(mapStyle("dark", "satellite").sources["esri-imagery"]).toMatchObject({
    tiles: [expect.stringMatching(/^https:\/\/server\.arcgisonline\.com\/[^?]+$/)],
  });
});
