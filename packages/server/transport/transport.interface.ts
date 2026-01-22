export interface ITransport {
    send(data: Uint8Array): void;
    close(): void;
}

export interface IServerTransport {
    listen(port: number): void;
    stop(): void;
}
