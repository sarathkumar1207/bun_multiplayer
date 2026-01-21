import { TickEngine } from "../tick/tick.engine.ts";
import { PluginManager } from "../plugin/plugin.manager.ts";
import { SimpleMatchmaker } from "../matchmaking/matchmaker.ts";
import { Session } from "../session/session.ts";
import type { ITransport, IServerTransport } from "../transport/transport.interface.ts";
import { WebSocketTransport } from "../transport/websocket.transport.ts";
import { Packet, PacketType } from "../protocol/packet.ts";

export class Server {
    public readonly tickEngine: TickEngine;
    public readonly pluginManager: PluginManager;
    public readonly matchmaker: SimpleMatchmaker;
    public readonly sessions: Map<string, Session> = new Map();

    private transport: IServerTransport;

    constructor() {
        this.tickEngine = new TickEngine();
        this.pluginManager = new PluginManager(this);
        this.matchmaker = new SimpleMatchmaker();
        this.transport = new WebSocketTransport(this);

        // Bind tick
        const originalTick = this.tickEngine.tick.bind(this.tickEngine);
        this.tickEngine.tick = () => {
            originalTick();
            this.onTick();
        };
    }

    public start(port: number = 3000): void {
        this.transport.listen(port);

        // Start tick loop (simple interval for now, can be optimized)
        setInterval(() => {
            this.tickEngine.tick();
        }, 1000 / 60); // 60 TPS
    }

    public onTick(): void {
        const deltaTime = 1000 / 60; // Fixed for now
        this.pluginManager.onTick(deltaTime);

        // Process matchmaking
        const matches = this.matchmaker.process();
        if (matches.length > 0) {
            console.log(`Created ${matches.length} matches`);
            // Handle match creation logic here (e.g. notify players)
        }
    }

    public onClientConnect(sessionId: string, transport: ITransport): void {
        const session = new Session(sessionId, transport);
        this.sessions.set(sessionId, session);
        console.log(`Client connected: ${sessionId}`);

        this.pluginManager.onPlayerJoin(sessionId);

        // Send welcome packet?
        const packet = new Packet(PacketType.CONNECT);
        session.send(packet.serialize());
    }

    public onClientMessage(sessionId: string, data: Uint8Array): void {
        const session = this.sessions.get(sessionId);
        if (!session) return;

        try {
            const packet = Packet.deserialize(data);
            // Handle packet
            // For now, just echo or pass to plugins?
            // Plugins might want to handle specific packets.
        } catch (e) {
            console.error("Failed to parse packet", e);
        }
    }

    public onClientDisconnect(sessionId: string): void {
        this.sessions.delete(sessionId);
        console.log(`Client disconnected: ${sessionId}`);
        this.pluginManager.onPlayerLeave(sessionId);
    }
}
