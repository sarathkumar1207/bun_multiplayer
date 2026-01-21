import { bench, run } from "mitata";
import { Server } from "../core/server/server.ts";
import { WebSocketTransport } from "../core/transport/websocket.transport.ts";

// Mock Transport to avoid network overhead in this specific test
// We want to test the framework's internal routing speed
class MockTransport {
    send(data: Uint8Array) { }
    close() { }
}

const server = new Server();
// We manually inject a session
server.onClientConnect("bench-session", new MockTransport() as any);

const packetData = new Uint8Array([2, 0, 0, 0]); // DATA packet, empty payload

bench("Server Packet Processing", () => {
    server.onClientMessage("bench-session", packetData);
});

bench("Tick Engine", () => {
    server.tickEngine.tick();
});

await run();
