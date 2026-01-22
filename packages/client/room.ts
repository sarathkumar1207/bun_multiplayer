import { Packet, PacketType } from "@sarathkumarm1207/aeon-mp-common";

export class Room {
    public id: string;
    public state: any;
    private _socket: WebSocket;
    private _messageHandlers: Map<string | number, (data: any) => void> = new Map();

    constructor(id: string, socket: WebSocket) {
        this.id = id;
        this._socket = socket;
    }

    public send(type: string | number, message: any) {
        const payload = new TextEncoder().encode(JSON.stringify({ type, data: message }));
        const packet = new Packet(PacketType.DATA, payload);
        this._socket.send(packet.serialize());
    }

    public onMessage(type: string | number, callback: (data: any) => void) {
        this._messageHandlers.set(type, callback);
    }

    /** @internal */
    public _onMessage(packet: Packet) {
        if (packet.type === PacketType.DATA) {
            try {
                const json = JSON.parse(new TextDecoder().decode(packet.payload));
                if (json.type && this._messageHandlers.has(json.type)) {
                    this._messageHandlers.get(json.type)!(json.data);
                }

                // Special handling for dynamic ID assignment from server
                if (json.type === "init" && json.roomId) {
                    this.id = json.roomId;
                }
            } catch (e) {
                // Ignore non-json or malformed packets
            }
        }
    }
}
