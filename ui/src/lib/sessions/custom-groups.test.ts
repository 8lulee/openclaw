// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  readSessionCustomGroupNames,
  readSessionCustomGroups,
  readSessionGroupDefaults,
  mergeSessionGroupDefaults,
  readSidebarSectionOrder,
} from "./custom-groups.ts";

describe("session group catalog readers", () => {
  it("normalizes valid names and ignores malformed entries", () => {
    expect(
      readSessionCustomGroupNames({
        groups: [{ name: " Alpha " }, { name: "" }, { name: 42 }, null],
      }),
    ).toEqual(["Alpha"]);
    expect(readSessionCustomGroupNames(null)).toEqual([]);
  });

  it("keeps the read-scoped catalog path-free", () => {
    expect(
      readSessionCustomGroups({
        groups: [
          { name: " Client ", position: 4, cwd: " /repos/client ", worktree: true },
          { name: "Local", position: "bad", cwd: 42, worktree: false },
        ],
      }),
    ).toEqual([
      { name: "Client", position: 4 },
      { name: "Local", position: 1 },
    ]);
  });

  it("reads and merges write-scoped New Session defaults", () => {
    const groups = readSessionCustomGroups({
      groups: [
        { name: "Client", position: 4 },
        { name: "Local", position: 1 },
      ],
    });
    const defaults = readSessionGroupDefaults({
      defaults: [
        { name: " Client ", cwd: " /repos/client ", worktree: true },
        { name: "Local", cwd: 42, worktree: false },
      ],
    });
    expect(mergeSessionGroupDefaults(groups, defaults)).toEqual([
      { name: "Client", position: 4, cwd: "/repos/client", worktree: true },
      { name: "Local", position: 1, worktree: false },
    ]);
  });

  it("reads normalized section order", () => {
    expect(
      readSidebarSectionOrder({
        sectionOrder: [
          " work ",
          "",
          42,
          "work",
          "category: Alpha ",
          " catalog: codex ",
          "catalog:",
        ],
      }),
    ).toEqual(["work", "category:Alpha", "catalog:codex"]);
    expect(readSidebarSectionOrder({})).toEqual([]);
  });
});
