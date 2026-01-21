import { bench, run } from "mitata";
import { Packet, PacketType } from "../core/protocol/packet.ts";
import { BinaryStream } from "../core/utils/binary-stream.ts";

// Setup
const payload = new Uint8Array(100).fill(1); // 100 bytes payload
const packet = new Packet(PacketType.DATA, payload);
const serialized = packet.serialize();

bench("Packet Serialize (100b)", () => {
    packet.serialize();
});

bench("Packet Deserialize (100b)", () => {
    Packet.deserialize(serialized);
});

bench("BinaryStream Write (Int32)", () => {
    const stream = new BinaryStream(1024);
    stream.writeInt32(123456);
});

bench("JSON Serialize (Baseline)", () => {
    JSON.stringify({ type: 2, payload: [/* 100 items */] });
});

await run();
