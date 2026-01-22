import { Room } from "./room.ts";
import type { Session } from "../session/session.ts";
import { SpatialGrid } from "../spatial/spatial.grid.ts";

interface PlayerState {
    id: string;
    sessionId: string;
    x: number;
    y: number;
    z: number; // For 3D or layered 2D
    rotation: number;
    state: any; // Animation state etc
}

interface GameRoomState {
    players: Map<string, PlayerState>;
}

export class GameRoom extends Room<GameRoomState> {
    public grid: SpatialGrid;

    // Config
    private readonly WORLD_WIDTH = 2000;
    private readonly WORLD_HEIGHT = 2000;
    private readonly GRID_SIZE = 100;

    constructor(roomId: string) {
        super(roomId);
        this.state = {
            players: new Map()
        };
        this.grid = new SpatialGrid(this.WORLD_WIDTH, this.WORLD_HEIGHT, this.GRID_SIZE);
    }

    public onCreate(options?: any): void {
        console.log(`GameRoom ${this.roomId} created`);

        // Register message handlers
        this.onMessage("move", (client, data) => this.handleMovement(client, data));
    }

    public onJoin(client: Session, options?: any): void {
        console.log(`Player ${client.id} joined room ${this.roomId}`);

        const player: PlayerState = {
            id: client.id,
            sessionId: client.id,
            x: 0,
            y: 0,
            z: 0,
            rotation: 0,
            state: {}
        };

        this.state.players.set(client.id, player);
        this.grid.insert(client.id, player.x, player.y);

        // Notify client they've joined and provide world config
        this.send(client, "init", {
            roomId: this.roomId,
            yourId: client.id,
            width: this.WORLD_WIDTH,
            height: this.WORLD_HEIGHT,
            players: [] // Client will discover players via AOI
        });
    }

    public onLeave(client: Session, consented?: boolean): void {
        const player = this.state.players.get(client.id);
        if (player) {
            this.grid.remove(client.id, player.x, player.y);
            this.state.players.delete(client.id);

            // Notify anyone who was watching this player
            for (const other of this.clients) {
                if (other.seenEntities.has(client.id)) {
                    other.seenEntities.delete(client.id);
                    this.send(other, "player_left", { id: client.id });
                }
            }
        }
    }

    private handleMovement(client: Session, data: any) {
        const player = this.state.players.get(client.id);
        if (!player) return;

        const oldX = player.x;
        const oldY = player.y;

        // Update state
        if (typeof data.x === 'number') player.x = data.x;
        if (typeof data.y === 'number') player.y = data.y;
        if (typeof data.rotation === 'number') player.rotation = data.rotation;

        // Update grid
        this.grid.update(player.id, oldX, oldY, player.x, player.y);

        // --- Entity Interest Management (Discovery) ---
        const currentNearbyIds = new Set(this.grid.getNearbyIds(player.x, player.y));

        // 1. Update what OTHERS see about THIS moving player
        for (const otherSession of this.clients) {
            if (otherSession.id === client.id) continue;

            const isNearby = currentNearbyIds.has(otherSession.id);
            const countsAsSeen = otherSession.seenEntities.has(player.id);

            if (isNearby && !countsAsSeen) {
                // Discovery: otherSession just saw player
                otherSession.seenEntities.add(player.id);
                this.send(otherSession, "player_joined", player);
            } else if (!isNearby && countsAsSeen) {
                // Loss of Interest: otherSession no longer sees player
                otherSession.seenEntities.delete(player.id);
                this.send(otherSession, "player_left", { id: player.id });
            } else if (isNearby && countsAsSeen) {
                // Continuous Interest: Just update movement
                this.send(otherSession, "player_moved", {
                    id: player.id,
                    x: player.x,
                    y: player.y,
                    rotation: player.rotation
                });
            }
        }

        // 2. Update what THIS moving player sees about OTHERS
        for (const nearbyId of currentNearbyIds) {
            if (nearbyId === client.id) continue;
            if (!client.seenEntities.has(nearbyId)) {
                const otherPlayer = this.state.players.get(nearbyId);
                if (otherPlayer) {
                    client.seenEntities.add(nearbyId);
                    this.send(client, "player_joined", otherPlayer);
                }
            }
        }

        // Cleanup entities no longer in range for THIS player
        for (const seenId of client.seenEntities) {
            if (!currentNearbyIds.has(seenId)) {
                client.seenEntities.delete(seenId);
                this.send(client, "player_left", { id: seenId });
            }
        }
    }
}
