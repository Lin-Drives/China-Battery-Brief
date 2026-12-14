import { describe, expect, it } from "vitest";
import { versionedAsset } from "./assets";
import { localizedCover } from "./cover";

describe("versionedAsset", () => {
  it("appends the version to cover and figure URLs", () => {
    expect(versionedAsset("/figures/066-capacity-gap.svg", "abc")).toBe(
      "/figures/066-capacity-gap.svg?v=abc",
    );
    expect(versionedAsset("/cover-066-zh.svg", "abc")).toBe(
      "/cover-066-zh.svg?v=abc",
    );
  });

  it("leaves other URLs and empty values alone", () => {
    expect(versionedAsset("/seal-cbb.svg", "abc")).toBe("/seal-cbb.svg");
    expect(versionedAsset("https://example.com/figure.svg", "abc")).toBe(
      "https://example.com/figure.svg",
    );
    expect(versionedAsset(undefined, "abc")).toBeUndefined();
  });

  it("does not append a second version", () => {
    expect(versionedAsset("/figures/x.svg?v=old", "abc")).toBe(
      "/figures/x.svg?v=old",
    );
  });

  it("preserves an existing query string", () => {
    expect(versionedAsset("/figures/x.svg?w=760", "abc")).toBe(
      "/figures/x.svg?w=760&v=abc",
    );
  });
});

describe("localizedCover", () => {
  it("localises and versions Chinese covers", () => {
    expect(localizedCover("/cover-066.svg", "zh")).toMatch(
      /^\/cover-066-zh\.svg\?v=/,
    );
  });

  it("keeps English covers unlocalised", () => {
    expect(localizedCover("/cover-066.svg", "en")).toMatch(
      /^\/cover-066\.svg\?v=/,
    );
  });

  it("passes non-cover assets through", () => {
    expect(localizedCover("/about-newsroom.png", "zh")).toBe(
      "/about-newsroom.png",
    );
  });
});
