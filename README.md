# Bun Multiplayer Core

A high-performance, low-latency multiplayer framework built on **Bun**.
Designed for real-time games and applications requiring binary protocols and efficient state management.

## Features

- **Runtime**: Built for Bun (fastest JavaScript runtime).
- **Protocol**: Custom Binary Protocol (Zero JSON).
- **Architecture**:
  - Plugin System
  - Tick-based Engine (Fixed Time Step)
  - Matchmaking Interface
- **Transport**: WebSocket (Bun.serve)

## Installation

```bash
bun install mp-core
```

## Usage

```typescript
import { Server } from "mp-core";

const server = new Server();

// Register plugins
// server.pluginManager.register(new MyGamePlugin());

server.start(3000);
console.log("Server started on port 3000");
```

## Performance Comparison

We compared `mp-core` (Binary Protocol) against traditional JSON-based approaches (like Socket.io default) using **mitata**.

### 1. Serialization Speed (Lower is Better)

| Framework / Style | Time per Op | Relative Speed |
|-------------------|-------------|----------------|
| **mp-core (Binary)** | **~309 ns** | **1.0x (Fastest)** |
| Socket.io (JSON) | ~1,010 ns | ~3.3x Slower |

### 2. Payload Size (Smaller is Better)

For a standard player update packet (ID, Position X/Y/Z, Rotation, Health, Ammo):

| Protocol | Payload Size | Savings |
|----------|--------------|---------|
| **mp-core (Binary)** | **28 bytes** | **-72%** |
| JSON String | ~100 bytes | Baseline |

> **Note**: Binary protocols significantly reduce bandwidth usage, which is critical for real-time multiplayer games running at 20-60 ticks per second.

### 3. Internal Routing

The internal tick engine and packet routing system operates at **~130ns** per operation, ensuring minimal overhead added by the framework itself.

## Visualization

Open `benchmarks/visualization.html` in your browser to see the interactive performance graphs.

## Benchmarks

To run the benchmarks yourself:

```bash
bun run bench
```

## License

MIT