export interface ISession {
    id: string;
    roomId: string | null;
    seenEntities: Set<string>;
    send(data: Uint8Array): void;
    disconnect(): void;
}
