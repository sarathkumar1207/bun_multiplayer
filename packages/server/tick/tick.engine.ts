export class TickEngine {
    private tickCount: number = 0;

    public tick(): void {
        this.tickCount++;
    }

    public getTicks(): number {
        return this.tickCount;
    }
}
