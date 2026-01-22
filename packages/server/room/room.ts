import type { Session } from "../session/session.ts";
import { IRoom } from "@sarathkumarm1207/aeon-mp-common";
import { Packet, PacketType } from "@sarathkumarm1207/aeon-mp-common";

export abstract class Room<TState = any> implements IRoom {
    public roomId: string;
    public clients: Session[] = [];
    public state!: TState;

    // Approximate 60 FPS default
    public patchRate: number = 1000 / 60;

    private messageHandlers: Map<string | number, (client: Session, data: any) => void> = new Map();

    constructor(roomId: string) {
        this.roomId = roomId;
    }

    // Abstract methods for the user to implement
    public abstract onCreate(options?: any): void;
    public abstract onJoin(client: Session, options?: any): void;
    public abstract onLeave(client: Session, consented?: boolean): void;

    // Optional
    public onDispose(): void { }

    // Methods for the user to call
    public broadcast(type: string | number, message: any, options: { except?: Session, only?: string[] } = {}) {
        // Simple serialization for now: JSON inside the payload
        // In a real high-perf scenario, use binary schemas
        const payload = new TextEncoder().encode(JSON.stringify({ type, data: message }));
        const packet = new Packet(PacketType.DATA, payload);
        const serialized = packet.serialize();

        for (const client of this.clients) {
            if (options.except && client.id === options.except.id) continue;
            if (options.only && !options.only.includes(client.id)) continue;
            client.send(serialized);
        }
    }

    public send(client: Session, type: string | number, message: any) {
        const payload = new TextEncoder().encode(JSON.stringify({ type, data: message }));
        const packet = new Packet(PacketType.DATA, payload);
        client.send(packet.serialize());
    }

    public onMessage(type: string | number, callback: (client: Session, message: any) => void) {
        this.messageHandlers.set(type, callback);
    }

    // Internal Lifecycle
    public _onJoin(client: Session, options?: any) {
        this.clients.push(client);
        this.onJoin(client, options);
    }

    public _onLeave(client: Session, consented: boolean = false) {
        this.clients = this.clients.filter(c => c.id !== client.id);
        this.onLeave(client, consented);
    }

    public _onMessage(client: Session, buffer: Uint8Array) {
        // Try to assume standard Packet structure first
        try {
            const packet = Packet.deserialize(buffer);
            if (packet.type === PacketType.DATA) {
                // Determine message type from payload (Assumption: JSON for ease of use)
                const text = new TextDecoder().decode(packet.payload);
                const json = JSON.parse(text);

                if (json.type && this.messageHandlers.has(json.type)) {
                    const handler = this.messageHandlers.get(json.type);
                    if (handler) handler(client, json.data);
                }
            } else {
                // Handle raw packet types if registered?
                if (this.messageHandlers.has(packet.type)) {
                    const handler = this.messageHandlers.get(packet.type);
                    if (handler) handler(client, packet.payload);
                }
            }
        } catch (e) {
            console.error(`Error processing message from ${client.id}:`, e);
        }
    }
}
