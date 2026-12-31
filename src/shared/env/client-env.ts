// NEXT_PUBLIC_* はブラウザに配布されるため、公開用の Basemaps キーだけを使う。
export const getCartoBasemapsKey = (): string | undefined =>
  process.env.NEXT_PUBLIC_CARTO_BASEMAPS_KEY?.trim();
