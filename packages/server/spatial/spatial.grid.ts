export class SpatialGrid {
    public width: number;
    public height: number;
    public gridSize: number;
    public cellsCount: number;
    public gridIds: Map<number, Set<string>>; // cell_index -> Set of entity IDs

    constructor(width: number, height: number, gridSize: number) {
        this.width = width;
        this.height = height;
        this.gridSize = gridSize;
        this.cellsCount = Math.floor(this.height / this.gridSize) * Math.floor(this.width / this.gridSize);
        this.gridIds = new Map();
    }

    // Convert world coordinates to cell index
    public getCellIndex(x: number, y: number): number {
        const adjustedX = x + (this.width / 2);
        const adjustedY = y + (this.height / 2);

        const col = Math.floor(adjustedX / this.gridSize);
        const row = Math.floor(adjustedY / this.gridSize);
        const numCols = this.width / this.gridSize;

        let cellIndex = row * numCols + col;

        if (cellIndex >= this.cellsCount) {
            cellIndex = this.cellsCount - 1;
        }
        return Math.floor(Math.max(0, cellIndex));
    }

    public insert(id: string, x: number, y: number): void {
        const index = this.getCellIndex(x, y);
        if (!this.gridIds.has(index)) {
            this.gridIds.set(index, new Set());
        }
        this.gridIds.get(index)!.add(id);
    }

    public remove(id: string, x: number, y: number): void {
        const index = this.getCellIndex(x, y);
        if (this.gridIds.has(index)) {
            this.gridIds.get(index)!.delete(id);
        }
    }

    public update(id: string, oldX: number, oldY: number, newX: number, newY: number): void {
        const oldIndex = this.getCellIndex(oldX, oldY);
        const newIndex = this.getCellIndex(newX, newY);

        if (oldIndex !== newIndex) {
            if (this.gridIds.has(oldIndex)) {
                this.gridIds.get(oldIndex)!.delete(id);
            }
            if (!this.gridIds.has(newIndex)) {
                this.gridIds.set(newIndex, new Set());
            }
            this.gridIds.get(newIndex)!.add(id);
        }
    }

    public getNearbyIds(x: number, y: number): string[] {
        const ids: string[] = [];
        const adjustedX = x + (this.width / 2);
        const adjustedY = y + (this.height / 2);
        const col = Math.floor(adjustedX / this.gridSize);
        const row = Math.floor(adjustedY / this.gridSize);
        const numCols = Math.floor(this.width / this.gridSize);
        const numRows = Math.floor(this.height / this.gridSize);

        // Check 3x3 grid around player
        for (let r = row - 1; r <= row + 1; r++) {
            if (r < 0 || r >= numRows) continue;
            for (let c = col - 1; c <= col + 1; c++) {
                if (c < 0 || c >= numCols) continue;

                const index = r * numCols + c;
                const cell = this.gridIds.get(index);
                if (cell) {
                    ids.push(...cell);
                }
            }
        }

        return ids;
    }
}
