import type { IPlugin } from "@sarathkumarm1207/aeon-mp-common";
import { Server } from "@sarathkumarm1207/aeon-mp-server";
import { GameRoom } from "@sarathkumarm1207/aeon-mp-server";

export class OpenWorldPlugin implements IPlugin {
    public name: string = "OpenWorldPlugin";
    public version: string = "1.0.0";

    private server!: Server;
    private readonly WORLD_ID = "main-world";

    public onInit(server: Server): void {
        this.server = server;
        console.log("OpenWorldPlugin initialized. Creating Main World...");

        try {
            this.server.roomManager.createRoom(this.WORLD_ID, GameRoom);
        } catch (e) {
            console.error("Failed to create main world room:", e);
        }
    }

    public onPlayerJoin(sessionId: string): void {
        console.log(`[OpenWorld] Auto-joining ${sessionId} to ${this.WORLD_ID}`);
        const session = this.server.sessions.get(sessionId);
        if (session) {
            session.roomId = this.WORLD_ID;
            this.server.roomManager.joinRoom(this.WORLD_ID, session);
        }
    }

    public onPlayerLeave(sessionId: string): void {
        // Room manager handles leave automatically via session disconnect, 
        // but we can log specific logic here if needed.
    }
}
