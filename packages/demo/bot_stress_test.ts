import { Packet, PacketType } from "../core/protocol/packet.ts";

const SERVER_URL = "ws://localhost:3000";
const NUM_BOTS = 100;
const TICK_RATE = 1000 / 20; // Bots move 20 times per second
const WORLD_SIZE = 2000;

class Bot {
    private socket: WebSocket;
    private x: number = Math.random() * WORLD_SIZE;
    private y: number = Math.random() * WORLD_SIZE;
    private id: string = "";
    private connected: boolean = false;

    constructor(index: number) {
        this.socket = new WebSocket(SERVER_URL);
        this.socket.binaryType = "arraybuffer";

        this.socket.onopen = () => {
            this.connected = true;
            // Send a data packet to trigger matchmaking/joining
            const joinPayload = JSON.stringify({ type: "join", data: {} });
            const packet = new Packet(PacketType.DATA, new TextEncoder().encode(joinPayload));
            this.socket.send(packet.serialize());
        };

        this.socket.onmessage = (event) => {
            const buffer = new Uint8Array(event.data as ArrayBuffer);
            const packet = Packet.deserialize(buffer);
            if (packet.type === PacketType.DATA) {
                const json = JSON.parse(new TextDecoder().decode(packet.payload));
                if (json.type === "init") {
                    this.id = json.yourId;
                }
            }
        };

        this.socket.onclose = () => {
            this.connected = false;
        };
    }

    public update() {
        if (!this.connected) return;

        // Random walk
        this.x += (Math.random() - 0.5) * 10;
        this.y += (Math.random() - 0.5) * 10;

        // Clamp
        this.x = Math.max(0, Math.min(WORLD_SIZE, this.x));
        this.y = Math.max(0, Math.min(WORLD_SIZE, this.y));

        const movePayload = JSON.stringify({
            type: "move",
            data: { x: this.x, y: this.y, rotation: Math.random() * Math.PI * 2 }
        });

        const packet = new Packet(PacketType.DATA, new TextEncoder().encode(movePayload));
        this.socket.send(packet.serialize());
    }
}

console.log(`Starting ${NUM_BOTS} bots...`);
const bots: Bot[] = [];

for (let i = 0; i < NUM_BOTS; i++) {
    // Staggered join to avoid overwhelming connection handshake at once
    setTimeout(() => {
        bots.push(new Bot(i));
    }, i * 50);
}

setInterval(() => {
    bots.forEach(bot => bot.update());
}, TICK_RATE);

// Simple benchmark reporting
setInterval(() => {
    console.log(`Bots active: ${bots.length} | Target: ${NUM_BOTS}`);
}, 5000);
