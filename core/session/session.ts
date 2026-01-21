import type { ITransport } from "../transport/transport.interface.ts";

export class Session {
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
