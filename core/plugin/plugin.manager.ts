import type { IPlugin } from "./plugin.interface.ts";
import type { Server } from "../server/server.ts";

export class PluginManager {
    private plugins: Map<string, IPlugin> = new Map();
    private server: Server;

    constructor(server: Server) {
        this.server = server;
    }

    public register(plugin: IPlugin): void {
        if (this.plugins.has(plugin.name)) {
            throw new Error(`Plugin ${plugin.name} already registered`);
        }
        this.plugins.set(plugin.name, plugin);
        plugin.onInit(this.server);
        console.log(`Plugin loaded: ${plugin.name} v${plugin.version}`);
    }

    public onTick(deltaTime: number): void {
        for (const plugin of this.plugins.values()) {
            if (plugin.onTick) {
                plugin.onTick(deltaTime);
            }
        }
    }

    public onPlayerJoin(sessionId: string): void {
        for (const plugin of this.plugins.values()) {
            if (plugin.onPlayerJoin) {
                plugin.onPlayerJoin(sessionId);
            }
        }
    }

    public onPlayerLeave(sessionId: string): void {
        for (const plugin of this.plugins.values()) {
            if (plugin.onPlayerLeave) {
                plugin.onPlayerLeave(sessionId);
            }
        }
    }
}
