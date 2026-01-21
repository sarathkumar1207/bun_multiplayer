import { BinaryStream, BinaryReader } from "../utils/binary-stream.ts";

export enum PacketType {
    CONNECT = 0,
    DISCONNECT = 1,
    DATA = 2,
    PING = 3,
    PONG = 4,
}

export class Packet {
    constructor(
        public type: PacketType,
        public payload: Uint8Array = new Uint8Array(0)
    ) { }

    public serialize(): Uint8Array {
        const stream = new BinaryStream(1 + this.payload.length);
        stream.writeUint8(this.type);
        // We append the payload directly
        const buffer = stream.getBuffer();
        const result = new Uint8Array(buffer.length + this.payload.length);
        result.set(buffer);
        result.set(this.payload, buffer.length);
        return result;
    }

    public static deserialize(buffer: Uint8Array): Packet {
        const reader = new BinaryReader(buffer);
        const type = reader.readUint8();
        const payload = buffer.subarray(1); // The rest is payload
        return new Packet(type, payload);
    }
}
