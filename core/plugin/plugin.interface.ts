import type { Server } from "../server/server.ts";

export interface IPlugin {
    name: string;
    version: string;
    onInit(server: Server): void;
    onTick?(deltaTime: number): void;
    onPlayerJoin?(sessionId: string): void;
    onPlayerLeave?(sessionId: string): void;
}
