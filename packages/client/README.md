# @sarathkumarm1207/aeon-mp-client

A lightweight, dependency-free browser SDK for **Aeon Multiplayer**.

The Aeon Client is designed for modern browsers and high-performance game clients (React, Vue, Vite, etc). It handles the low-level binary protocol, connection lifecycles, and room join routines.

## Features
- **Binary Handshake**: Seamlessly handles Aeon's proprietary binary protocol.
- **Heartbeat & Reconnection**: Automatic management of connection stability.
- **Room Handles**: Simple API for joining, leaving, and listening to authoritative room events.
- **Ultra-Lightweight**: Minimal bundle footprint for browser performance.

## Quick Start
```typescript
import { MultiplayerClient } from "@sarathkumarm1207/aeon-mp-client";

const client = new MultiplayerClient("ws://localhost:3000");

async function start() {
    await client.connect();
    const room = client.joinOrCreate("lobby");

    room.onMessage("player_moved", (data) => {
        // Sync remote player visual
    });
}

start();
```

## Installation
```bash
npm install @sarathkumarm1207/aeon-mp-client
```

Visit the [Full Documentation](https://github.com/sarathkumarm1207/aeon-multiplayer#readme) for more details.
