import type { IMatchmaker, IMatchTicket, IMatch } from "./matchmaking.interface.ts";

export class SimpleMatchmaker implements IMatchmaker {
    private queue: IMatchTicket[] = [];
    private readonly playersPerMatch: number;

    constructor(playersPerMatch: number = 2) {
        this.playersPerMatch = playersPerMatch;
    }

    public addTicket(ticket: IMatchTicket): void {
        this.queue.push(ticket);
    }

    public removeTicket(ticketId: string): void {
        this.queue = this.queue.filter((t) => t.id !== ticketId);
    }

    public process(): IMatch[] {
        const matches: IMatch[] = [];

        while (this.queue.length >= this.playersPerMatch) {
            const tickets = this.queue.splice(0, this.playersPerMatch);
            const match: IMatch = {
                id: crypto.randomUUID(),
                tickets,
                createdAt: Date.now(),
            };
            matches.push(match);
        }

        return matches;
    }
}
