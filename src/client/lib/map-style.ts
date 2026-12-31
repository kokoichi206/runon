import type { StyleSpecification } from "maplibre-gl";

import type { ResolvedTheme } from "@/client/lib/theme";
import { getCartoBasemapsKey } from "@/shared/env/client-env";

// CARTO Basemaps は OpenStreetMap と CARTO の両方の帰属表記が必要。
const CARTO_ATTRIBUTION =
  "© <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">OpenStreetMap</a> contributors © <a href=\"https://carto.com/attributions\" target=\"_blank\" rel=\"noopener\">CARTO</a>";

// Esri World Imagery（キー不要の衛星/航空写真ラスター）。帰属表記が必須。
const ESRI_IMAGERY_ATTRIBUTION =
  "Imagery © <a href=\"https://www.esri.com\" target=\"_blank\" rel=\"noopener\">Esri</a>, Maxar, Earthstar Geographics";

const cartoTiles = (variant: "light_all" | "dark_all"): string[] => {
  const key = getCartoBasemapsKey();
  const query = key ? `?key=${encodeURIComponent(key)}` : "";
  return ["a", "b", "c", "d"].map(
    (s) => `https://${s}.basemaps.cartocdn.com/${variant}/{z}/{x}/{y}.png${query}`
  );
};

/**
 * ベースマップの種類。map=テーマ連動の地図、satellite=衛星写真。
 */
export type Basemap = "map" | "satellite";

const cartoStyle = (theme: ResolvedTheme): StyleSpecification => {
  const variant = theme === "dark" ? "dark_all" : "light_all";
  return {
    version: 8,
    sources: {
      carto: {
        type: "raster",
        tiles: cartoTiles(variant),
        tileSize: 256,
        attribution: CARTO_ATTRIBUTION,
      },
    },
    layers: [{
      id: "carto",
      type: "raster",
      source: "carto",
    }],
  };
};

const satelliteStyle = (): StyleSpecification => ({
  version: 8,
  sources: {
    "esri-imagery": {
      type: "raster",
      // Esri は y/x の順（{z}/{y}/{x}）。
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      attribution: ESRI_IMAGERY_ATTRIBUTION,
    },
  },
  layers: [{
    id: "esri-imagery",
    type: "raster",
    source: "esri-imagery",
  }],
});

export const mapStyle = (theme: ResolvedTheme, basemap: Basemap = "map"): StyleSpecification =>
  basemap === "satellite" ? satelliteStyle() : cartoStyle(theme);

/**
 * ルート/マーカーの描画色。MapLibre の paint は CSS 変数を読めないため JS 側で持つ。
 * - palette: 比較モードで候補を識別する色（候補ごとに割り当て、地図とパネルで一致させる）
 * - ghost: フォーカスモードで非選択ルートを薄く描く色
 * 各テーマのタイル（dark/light）上でコントラストが出るよう色を分けている。
 */
export const MAP_COLORS: Record<
  ResolvedTheme,
  {
    marker: string;
    ghost: string;
    palette: string[];
  }
> = {
  dark: {
    marker: "#ff5a1f",
    ghost: "#6b7785",
    palette: ["#ff5a1f", "#22d3ee", "#a78bfa", "#34d399", "#ffb020", "#f472b6"],
  },
  light: {
    marker: "#d9480f",
    ghost: "#9b9186",
    palette: ["#d9480f", "#0e7490", "#7c3aed", "#047857", "#b5740a", "#be185d"],
  },
};

/**
 * 候補インデックスに対応するルート色（地図とパネルのスウォッチで共有）。
 */
export const routeColor = (theme: ResolvedTheme, index: number): string => {
  const p = MAP_COLORS[theme].palette;
  return p[index % p.length]!;
};
