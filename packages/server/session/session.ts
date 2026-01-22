import type { ITransport } from "../transport/transport.interface.ts";
import type { ISession } from "@sarathkumarm1207/aeon-mp-common";

export class Session implements ISession {
    public roomId: string | null = null;
    public seenEntities: Set<string> = new Set();

    constructor(
        public readonly id: string,
        private readonly transport: ITransport
    ) { }

    public send(data: Uint8Array): void {
        this.transport.send(data);
    }

    public disconnect(): void {
        this.transport.close();
    }
}
