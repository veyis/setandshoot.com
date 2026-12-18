import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  LANDING_PHOTOS,
  HERO_IMAGE_FILES,
  getAboutFallbackPhoto,
  getHeroPhotos,
  getHighlightPhotos,
  type LandingPhotoRole,
} from "@/lib/landing/photos";

const PUBLIC = path.join(process.cwd(), "public");
const LANDING_DIR = path.join(PUBLIC, "images/landing");

function diskPath(src: string): string {
  return path.join(PUBLIC, src.replace(/^\//, ""));
}

describe("landing photos — hero asset integrity", () => {
  it("registers exactly the 8 generated hero JPEGs", () => {
    expect(LANDING_PHOTOS).toHaveLength(HERO_IMAGE_FILES.length);
    expect(getHeroPhotos("en")).toHaveLength(HERO_IMAGE_FILES.length);
  });

  it("maps each configured photo to an existing file on disk", () => {
    for (const photo of LANDING_PHOTOS) {
      const file = diskPath(photo.src);
      expect(fs.existsSync(file), `${photo.id} → ${photo.src} must exist`).toBe(true);
    }
  });

  it("uses every hero-*.jpg on disk (no orphans, no missing)", () => {
    const onDisk = fs
      .readdirSync(LANDING_DIR)
      .filter((f) => f.startsWith("hero-") && f.endsWith(".jpg"))
      .sort();

    expect(onDisk).toEqual([...HERO_IMAGE_FILES].sort());

    const configured = LANDING_PHOTOS.map((p) => path.basename(p.src)).sort();
    expect(configured).toEqual(onDisk);
  });

  it("assigns unique ids and /images/landing/hero-*.jpg paths", () => {
    const ids = new Set<LandingPhotoRole>();
    for (const photo of LANDING_PHOTOS) {
      expect(ids.has(photo.id), `duplicate id: ${photo.id}`).toBe(false);
      ids.add(photo.id);
      expect(photo.src).toMatch(/^\/images\/landing\/hero-[a-z]+\.jpg$/);
      expect(photo.width).toBeGreaterThan(0);
      expect(photo.height).toBeGreaterThan(0);
      expect(photo.alt.en.length).toBeGreaterThan(0);
      expect(photo.alt.de.length).toBeGreaterThan(0);
    }
  });

  it("includes all frames in hero rotation and work mosaic highlights", () => {
    const hero = getHeroPhotos("en");
    const highlights = getHighlightPhotos("en");
    expect(hero.map((p) => p.id)).toEqual(LANDING_PHOTOS.map((p) => p.id));
    expect(highlights.map((p) => p.id)).toEqual(LANDING_PHOTOS.map((p) => p.id));
    for (const photo of LANDING_PHOTOS) {
      expect(photo.isHighlight).toBe(true);
    }
  });

  it("loads cover first — the photo-of-the-year frame leads the rotator", () => {
    expect(getHeroPhotos("en")[0]?.id).toBe("cover");
    expect(getHeroPhotos("en")[0]?.src).toBe("/images/landing/hero-cover.jpg");
  });

  it("provides a dedicated 3:4 editorial about portrait on disk", () => {
    const enPortrait = getAboutFallbackPhoto("en");
    const dePortrait = getAboutFallbackPhoto("de");
    expect(enPortrait.src).toBe("/images/landing/about-portrait.jpg");
    expect(fs.existsSync(diskPath(enPortrait.src))).toBe(true);
    expect(enPortrait.height).toBeGreaterThan(enPortrait.width);
    expect(enPortrait.alt).not.toBe(dePortrait.alt);
  });
});

describe("landing photos — hero display metadata", () => {
  it("resolves a per-photo kicker, cameraSpec, and location for every hero photo (en)", () => {
    const photos = getHeroPhotos("en");
    expect(photos.length).toBe(8);
    for (const p of photos) {
      expect(typeof p.kicker).toBe("string");
      expect(typeof p.cameraSpec).toBe("string");
      expect(typeof p.location).toBe("string");
      expect(p.kicker.length).toBeGreaterThan(0);
      expect(p.cameraSpec.length).toBeGreaterThan(0);
      expect(p.location.length).toBeGreaterThan(0);
    }
  });

  it("returns localized German kicker strings when locale is 'de'", () => {
    const en = getHeroPhotos("en");
    const de = getHeroPhotos("de");
    expect(en.length).toBe(de.length);
    const enCover = en.find((p) => p.id === "cover");
    const deCover = de.find((p) => p.id === "cover");
    expect(enCover!.kicker).not.toBe(deCover!.kicker);
  });
});
