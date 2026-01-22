export interface IMatchTicket {
    id: string;
    sessionId: string;
    attributes: Record<string, any>;
    createdAt: number;
}

export interface IMatch {
    id: string;
    tickets: IMatchTicket[];
    createdAt: number;
}

export interface IMatchmaker {
    addTicket(ticket: IMatchTicket): void;
    removeTicket(ticketId: string): void;
    process(): IMatch[];
}
