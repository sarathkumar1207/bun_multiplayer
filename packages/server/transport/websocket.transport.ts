import type { ITransport, IServerTransport } from "./transport.interface.ts";
import type { Server } from "../server/server.ts";
import type { ServerWebSocket } from "bun";

interface WebSocketData {
    sessionId: string;
}

export class WebSocketConnection implements ITransport {
    constructor(private ws: ServerWebSocket<WebSocketData>) { }

    public send(data: Uint8Array): void {
        this.ws.send(data);
    }

    public close(): void {
        this.ws.close();
    }
}

export class WebSocketTransport implements IServerTransport {
    private serverInstance: any;
    private server: Server;

    constructor(server: Server) {
        this.server = server;
    }

    public listen(port: number): void {
        const that = this;
        this.serverInstance = Bun.serve<WebSocketData>({
            port: port,
            fetch(req, server) {
                if (server.upgrade(req, {
                    data: { sessionId: crypto.randomUUID() },
                })) {
                    return;
                }
                return new Response("Aeon Multiplayer Server");
            },
            websocket: {
                open(ws) {
                    const connection = new WebSocketConnection(ws);
                    that.server.onClientConnect(ws.data.sessionId, connection);
                },
                message(ws, message) {
                    if (message instanceof Uint8Array) {
                        that.server.onClientMessage(ws.data.sessionId, message);
                    }
                },
                close(ws) {
                    that.server.onClientDisconnect(ws.data.sessionId);
                },
            },
        });
        console.log(`Listening on port ${port}`);
    }

    public stop(): void {
        if (this.serverInstance) {
            this.serverInstance.stop();
        }
    }
}
