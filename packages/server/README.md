# @sarathkumarm1207/aeon-mp-server

The industry's fastest Bun-native authoritative game server engine.

Aeon Server leverages Bun's native C++ WebSocket implementation to provide sub-millisecond handshake times and hyper-efficient message routing.

## Features
- **Authoritative Rooms**: Define logic that runs strictly on the server.
- **Spatial Grid (AOI)**: Built-in 9-cell awareness radius to handle thousands of players per room.
- **Matchmaking**: Built-in MMR-based matchmaking systems.
- **Tick Engine**: High-precision game loops (60 FPS default).
- **Plugin System**: Modular architecture for extending functionality.

## Quick Start
```typescript
import { Server, Room } from "@sarathkumarm1207/aeon-mp-server";

class MyRoom extends Room {
    onCreate() {
        this.onMessage("move", (client, data) => {
            this.broadcast("player_moved", { id: client.id, ...data });
        });
    }
}

const server = new Server();
server.start(3000);
```

## Installation
```bash
bun add @sarathkumarm1207/aeon-mp-server
```

Visit the [Full Documentation](https://github.com/sarathkumarm1207/aeon-multiplayer#readme) for architectural deep-dives.
