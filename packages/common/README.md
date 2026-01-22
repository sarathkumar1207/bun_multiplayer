# @sarathkumarm1207/aeon-mp-common

The shared core protocol for **Aeon Multiplayer**.

This package contains the foundational utilities used by both the Aeon Server and Client SDKs.

## Features
- **BinaryStream**: High-efficiency buffer writer/reader for network packets.
- **Packet Protocol**: Definition of the Aeon header-first binary protocol.
- **Shared Interfaces**: Core definitions for Rooms, Sessions, and Plugins.

## Installation
```bash
bun add @sarathkumarm1207/aeon-mp-common
```

## Part of the Aeon Ecosystem
Aeon is a modular multiplayer framework. This package is usually installed alongside:
- `@sarathkumarm1207/aeon-mp-server` (Authoritative Server)
- `@sarathkumarm1207/aeon-mp-client` (Browser Client SDK)

Visit the [Documentation](https://github.com/sarathkumarm1207/aeon-multiplayer#readme) for more details.
