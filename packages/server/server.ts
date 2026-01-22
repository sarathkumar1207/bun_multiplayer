import { TickEngine } from "./tick/tick.engine.ts";
import { PluginManager } from "./plugin/plugin.manager.ts";
import { SimpleMatchmaker } from "./matchmaking/matchmaker.ts";
import { Session } from "./session/session.ts";
import type { ITransport, IServerTransport } from "./transport/transport.interface.ts";
import { WebSocketTransport } from "./transport/websocket.transport.ts";
import { Packet, PacketType } from "@sarathkumarm1207/aeon-mp-common";
import { RoomManager } from "./room/room.manager.ts";
import { GameRoom } from "./room/game.room.ts";

export class Server {
    public readonly tickEngine: TickEngine;
    public readonly pluginManager: PluginManager;
    public readonly matchmaker: SimpleMatchmaker;
    public readonly roomManager: RoomManager;
    public readonly sessions: Map<string, Session> = new Map();

    private transport: IServerTransport;

    constructor() {
        this.tickEngine = new TickEngine();
        this.pluginManager = new PluginManager(this);
        this.matchmaker = new SimpleMatchmaker();
        this.roomManager = new RoomManager();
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
            const start = performance.now();
            this.tickEngine.tick();
            const duration = performance.now() - start;
            if (duration > 10) { // Warn if tick takes > 10ms
                // console.warn(`Slow tick: ${duration.toFixed(2)}ms`); 
            }
        }, 1000 / 60); // 60 TPS
    }

    public onTick(): void {
        const deltaTime = 1000 / 60; // Fixed for now
        this.pluginManager.onTick(deltaTime);

        // Process matchmaking
        const matches = this.matchmaker.process();
        if (matches.length > 0) {
            for (const match of matches) {
                console.log(`Match created: ${match.id}`);

                try {
                    // Create a GameRoom for this match
                    const room = this.roomManager.createRoom(match.id, GameRoom);

                    // Add all matched players to the room
                    for (const ticket of match.tickets) {
                        const session = this.sessions.get(ticket.id);
                        if (session) {
                            session.roomId = match.id;
                            this.roomManager.joinRoom(match.id, session);
                        }
                    }
                } catch (e) {
                    console.error(`Failed to handle match ${match.id}`, e);
                }
            }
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
            // Check if player is in a room, if so, forward to room
            if (session.roomId) {
                this.roomManager.onMessage(session.roomId, session, data);
            } else {
                // Handle global packets (like matchmaking request)
                const packet = Packet.deserialize(data);

                // Temporary: Auto-queue for matchmaking on any message for testing
                // Real implementation would check packet type
                if (packet.type === PacketType.DATA) {
                    // Assuming empty or specific data means "Queue me"
                    this.matchmaker.addTicket({
                        id: sessionId,
                        sessionId: sessionId,
                        attributes: { mmr: 1000 },
                        createdAt: Date.now()
                    });
                    console.log(`Added ${sessionId} to matchmaking queue`);
                }
            }
        } catch (e) {
            console.error("Failed to parse packet", e);
        }
    }

    public onClientDisconnect(sessionId: string): void {
        const session = this.sessions.get(sessionId);
        if (session && session.roomId) {
            this.roomManager.leaveRoom(session.roomId, session);
        }

        this.sessions.delete(sessionId);
        console.log(`Client disconnected: ${sessionId}`);
        this.pluginManager.onPlayerLeave(sessionId);
    }
}
