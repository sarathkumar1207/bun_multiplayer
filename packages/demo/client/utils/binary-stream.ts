export class BinaryStream {
    private buffer: Uint8Array;
    private view: DataView;
    private offset: number = 0;

    constructor(size: number = 1024) {
        this.buffer = new Uint8Array(size);
        this.view = new DataView(this.buffer.buffer);
    }

    public writeUint8(value: number): void {
        this.ensureCapacity(1);
        this.view.setUint8(this.offset, value);
        this.offset += 1;
    }

    public writeInt16(value: number): void {
        this.ensureCapacity(2);
        this.view.setInt16(this.offset, value, true); // Little endian
        this.offset += 2;
    }

    public writeInt32(value: number): void {
        this.ensureCapacity(4);
        this.view.setInt32(this.offset, value, true);
        this.offset += 4;
    }

    public writeFloat32(value: number): void {
        this.ensureCapacity(4);
        this.view.setFloat32(this.offset, value, true);
        this.offset += 4;
    }

    public writeString(value: string): void {
        const encoder = new TextEncoder();
        const encoded = encoder.encode(value);
        this.writeUint8(encoded.length); // Simple length prefix (max 255 chars for now)
        this.ensureCapacity(encoded.length);
        this.buffer.set(encoded, this.offset);
        this.offset += encoded.length;
    }

    public getBuffer(): Uint8Array {
        return this.buffer.subarray(0, this.offset);
    }

    private ensureCapacity(bytes: number): void {
        if (this.offset + bytes > this.buffer.byteLength) {
            const newBuffer = new Uint8Array(this.buffer.byteLength * 2);
            newBuffer.set(this.buffer);
            this.buffer = newBuffer;
            this.view = new DataView(this.buffer.buffer);
        }
    }
}

export class BinaryReader {
    private view: DataView;
    private offset: number = 0;

    constructor(buffer: Uint8Array) {
        this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    }

    public readUint8(): number {
        const value = this.view.getUint8(this.offset);
        this.offset += 1;
        return value;
    }

    public readInt16(): number {
        const value = this.view.getInt16(this.offset, true);
        this.offset += 2;
        return value;
    }

    public readInt32(): number {
        const value = this.view.getInt32(this.offset, true);
        this.offset += 4;
        return value;
    }

    public readFloat32(): number {
        const value = this.view.getFloat32(this.offset, true);
        this.offset += 4;
        return value;
    }

    public readString(): string {
        const length = this.readUint8();
        const decoder = new TextDecoder();
        const value = decoder.decode(new Uint8Array(this.view.buffer, this.view.byteOffset + this.offset, length));
        this.offset += length;
        return value;
    }
}
