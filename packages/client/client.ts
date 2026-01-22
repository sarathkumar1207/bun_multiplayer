import { Packet, PacketType } from "@sarathkumarm1207/aeon-mp-common";
import { Room } from "./room.ts";

export class Client {
    private _socket: WebSocket | null = null;
    private _rooms: Map<string, Room> = new Map();
    private _eventHandlers: Map<string, Function[]> = new Map();
    private _url: string;

    constructor(url: string) {
        this._url = url;
    }

    public connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            try {
                this._socket = new WebSocket(this._url);
                this._socket.binaryType = "arraybuffer";

                this._socket.onopen = () => {
                    this._emit("connected");
                    resolve();
                };

                this._socket.onmessage = (event) => this._onMessage(event);

                this._socket.onerror = (err) => {
                    this._emit("error", err);
                    reject(err);
                };

                this._socket.onclose = (event) => {
                    this._emit("disconnected", event);
                };
            } catch (e) {
                reject(e);
            }
        });
    }

    public joinOrCreate(roomName: string, options: any = {}): Room {
        if (!this._socket || this._socket.readyState !== WebSocket.OPEN) {
            throw new Error("Client is not connected. Call connect() first.");
        }

        // Create a localized room proxy
        const room = new Room(roomName, this._socket);
        this._rooms.set(roomName, room);

        // Send join request to server
        const payload = JSON.stringify({ type: "join", name: roomName, options });
        const packet = new Packet(PacketType.DATA, new TextEncoder().encode(payload));
        this._socket.send(packet.serialize());

        return room;
    }

    public on(event: "connected" | "disconnected" | "error", callback: Function) {
        if (!this._eventHandlers.has(event)) {
            this._eventHandlers.set(event, []);
        }
        this._eventHandlers.get(event)!.push(callback);
    }

    private _onMessage(event: MessageEvent) {
        const buffer = new Uint8Array(event.data);
        const packet = Packet.deserialize(buffer);

        if (packet.type === PacketType.PING) {
            this._socket?.send(new Packet(PacketType.PONG).serialize());
            return;
        }

        // Forward packets to all active room proxies
        // In a more advanced version, we would route by ID if current protocol supported it.
        this._rooms.forEach(room => room._onMessage(packet));
    }

    private _emit(event: string, data?: any) {
        this._eventHandlers.get(event)?.forEach(cb => cb(data));
    }

    public close() {
        this._socket?.close();
    }
}
