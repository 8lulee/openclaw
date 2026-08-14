// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import type { GatewayBrowserClient } from "../../api/gateway.ts";
import { createSessionCapability } from "./index.ts";
import { createGatewayHarness } from "./session-capability.test-support.ts";

const METHODS = ["sessions.groups.list", "sessions.groups.defaults.list"];

describe("session group defaults access", () => {
  it("loads saved paths only through the write-scoped defaults method", async () => {
    const request = vi.fn(async (method: string) => {
      if (method === "sessions.groups.list") {
        return {
          groups: [{ name: "Client", position: 0, cwd: "/leaked/by/catalog", worktree: false }],
        };
      }
      if (method === "sessions.groups.defaults.list") {
        return { defaults: [{ name: "Client", cwd: "/repos/client", worktree: true }] };
      }
      throw new Error(`Unexpected request: ${method}`);
    });
    const client = { request } as unknown as GatewayBrowserClient;
    const { gateway } = createGatewayHarness(client, METHODS, ["operator.write"]);
    const sessions = createSessionCapability(gateway);

    await sessions.groupsLoad();

    expect(request).toHaveBeenCalledWith("sessions.groups.defaults.list", {});
    expect(sessions.state.groupSettings).toEqual([
      { name: "Client", position: 0, cwd: "/repos/client", worktree: true },
    ]);
    sessions.dispose();
  });

  it("does not request saved paths for an operator.read client", async () => {
    const request = vi.fn(async (method: string) => {
      if (method === "sessions.groups.list") {
        return { groups: [{ name: "Client", position: 0 }] };
      }
      throw new Error(`Unexpected request: ${method}`);
    });
    const client = { request } as unknown as GatewayBrowserClient;
    const { gateway } = createGatewayHarness(client, METHODS, ["operator.read"]);
    const sessions = createSessionCapability(gateway);

    await sessions.groupsLoad();

    expect(request).toHaveBeenCalledOnce();
    expect(request).toHaveBeenCalledWith("sessions.groups.list", {});
    expect(sessions.state.groupSettings).toEqual([{ name: "Client", position: 0 }]);
    sessions.dispose();
  });
});
