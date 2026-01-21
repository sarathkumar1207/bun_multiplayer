import { bench, run } from "mitata";
import { BinaryStream } from "../core/utils/binary-stream.ts";

// --- Setup Data ---
const position = { x: 123.45, y: 678.90, z: -12.34 };
const rotation = 45.5;
const state = {
    id: "player-1",
    pos: position,
    rot: rotation,
    health: 100,
    ammo: 30
};

// --- 1. Socket.io Style (JSON + Event String) ---
// Format: 42["update", { ...state }]
bench("Socket.io Style (JSON)", () => {
    const str = `42["update",${JSON.stringify(state)}]`;
    // Simulate parsing
    const packetType = str.substring(0, 2);
    const data = JSON.parse(str.substring(2));
});

// --- 2. mp-core (BinaryStream - Optimized) ---
// Pre-allocate buffer to simulate real-world usage where we reuse buffers
const sharedStream = new BinaryStream(128);

bench("mp-core (BinaryStream)", () => {
    // Reset offset manually (simulating reuse)
    const s = sharedStream;
    (s as any).offset = 0; // Hack for bench, in real code we'd have a reset() method

    // Write OpCode (1 byte)
    s.writeUint8(1);

    // Write ID (String)
    s.writeString(state.id);

    // Write Position (3 x Float32)
    s.writeFloat32(state.pos.x);
    s.writeFloat32(state.pos.y);
    s.writeFloat32(state.pos.z);

    // Write Rotation (Float32)
    s.writeFloat32(state.rot);

    // Write Health/Ammo (Uint8)
    s.writeUint8(state.health);
    s.writeUint8(state.ammo);

    const buffer = s.getBuffer();
});

await run();
