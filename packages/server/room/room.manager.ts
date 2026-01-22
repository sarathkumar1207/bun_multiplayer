import type { Room } from "./room.ts";
import type { Session } from "../session/session.ts";

export class RoomManager {
    private rooms: Map<string, Room> = new Map();

    public createRoom(roomId: string, roomClass: new (id: string) => Room, options?: any): Room {
        if (this.rooms.has(roomId)) {
            throw new Error(`Room ${roomId} already exists`);
        }

        const room = new roomClass(roomId);
        room.onCreate(options);
        this.rooms.set(roomId, room);
        console.log(`Room created: ${roomId}`);
        return room;
    }

    public getRoom(roomId: string): Room | undefined {
        return this.rooms.get(roomId);
    }

    public removeRoom(roomId: string): void {
        const room = this.rooms.get(roomId);
        if (room) {
            room.onDispose();
            this.rooms.delete(roomId);
            console.log(`Room removed: ${roomId}`);
        }
    }

    public joinRoom(roomId: string, client: Session, options?: any): void {
        const room = this.rooms.get(roomId);
        if (!room) {
            throw new Error(`Room ${roomId} not found`);
        }
        room._onJoin(client, options);
    }

    public leaveRoom(roomId: string, client: Session): void {
        const room = this.rooms.get(roomId);
        if (room) {
            room._onLeave(client);
        }
    }

    public onMessage(roomId: string, client: Session, data: Uint8Array): void {
        const room = this.rooms.get(roomId);
        if (room) {
            room._onMessage(client, data);
        }
    }
}
