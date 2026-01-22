import type { ISession } from "@sarathkumarm1207/aeon-mp-common";

export interface IRoom {
    roomId: string;
    clients: ISession[];

    onCreate(options?: any): void;
    onJoin(client: ISession, options?: any): void;
    onLeave(client: ISession, consented?: boolean): void;
    onMessage(type: string | number, callback: (client: ISession, message: any) => void): void;
    onDispose(): void;

    // Internal use
    _onJoin(client: ISession, options?: any): void;
    _onLeave(client: ISession, consented?: boolean): void;
    _onMessage(client: ISession, message: Uint8Array): void;
}
