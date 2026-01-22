import { Server } from "@sarathkumarm1207/aeon-mp-server";
import { OpenWorldPlugin } from "./open-world.plugin.ts";

const server = new Server();

// Register the Open World logic
server.pluginManager.register(new OpenWorldPlugin());

// Start the server
// Note: We might want to allow external access (0.0.0.0) if testing from other devices, 
// but localhost is fine for now.
server.start(3000);

console.log("Open World Game Server running on port 3000");
