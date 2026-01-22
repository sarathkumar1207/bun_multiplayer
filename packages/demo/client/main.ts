import './style.css';
import { MultiplayerClient } from "@sarathkumarm1207/aeon-mp-client";
import { Packet, PacketType } from "@sarathkumarm1207/aeon-mp-common";

const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const uiStats = {
    ping: document.getElementById('ping')!,
    fps: document.getElementById('fps')!,
    playerCount: document.getElementById('playerCount')!
};

// Game State
interface Player {
    id: string;
    x: number;
    y: number;
    rotation: number;
    targetX?: number;
    targetY?: number;
    lerpAlpha?: number;
}

let myId: string | null = null;
const players: Map<string, Player> = new Map();
let worldWidth = 2000;
let worldHeight = 2000;
const camera = { x: 0, y: 0 };
const keys: Record<string, boolean> = {};

// Initialize Aeon Client
const client = new MultiplayerClient('ws://localhost:3000');

async function start() {
    await client.connect();
    const room = client.joinOrCreate('main-world');

    room.onMessage("init", (data) => {
        myId = data.yourId;
        worldWidth = data.width;
        worldHeight = data.height;
        console.log("Joined as:", myId);
    });

    room.onMessage("player_joined", (data) => {
        if (!players.has(data.id)) {
            players.set(data.id, {
                id: data.id,
                x: data.x || 0,
                y: data.y || 0,
                rotation: data.rotation || 0
            });
        }
    });

    room.onMessage("player_left", (data) => {
        players.delete(data.id);
    });

    room.onMessage("player_moved", (data) => {
        const p = players.get(data.id);
        if (p) {
            p.targetX = data.x;
            p.targetY = data.y;
            p.rotation = data.rotation;
        }
    });

    // Stats loop
    setInterval(() => {
        uiStats.ping.innerText = client.getLatency().toString();
    }, 1000);

    requestAnimationFrame(loop);
}

// Input Handling
window.addEventListener('keydown', (e) => keys[e.key.toLowerCase()] = true);
window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);

function update(dt: number) {
    const speed = 300 * dt;
    let dx = 0;
    let dy = 0;

    if (keys['w']) dy -= speed;
    if (keys['s']) dy += speed;
    if (keys['a']) dx -= speed;
    if (keys['d']) dx += speed;

    if (myId && (dx !== 0 || dy !== 0)) {
        const me = players.get(myId);
        if (me) {
            me.x += dx;
            me.y += dy;
            me.x = Math.max(0, Math.min(worldWidth, me.x));
            me.y = Math.max(0, Math.min(worldHeight, me.y));

            // Use the room handle to send movement
            const room = client.getRoom('main-world');
            if (room) {
                room.send('move', { x: me.x, y: me.y, rotation: 0 });
            }
        }
    }

    // Interpolation
    players.forEach(p => {
        if (p.id !== myId && p.targetX !== undefined && p.targetY !== undefined) {
            p.x += (p.targetX - p.x) * 0.15;
            p.y += (p.targetY - p.y) * 0.15;
        }
    });

    // Camera
    if (myId) {
        const me = players.get(myId);
        if (me) {
            camera.x += (me.x - camera.x) * 0.1;
            camera.y += (me.y - camera.y) * 0.1;
        }
    }
}

function draw() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.fillStyle = '#0a0c10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(cx - camera.x, cy - camera.y);

    // Border
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, worldWidth, worldHeight);

    // Players
    players.forEach(p => {
        ctx.fillStyle = p.id === myId ? '#00ffa3' : '#00d1ff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 20, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.font = '12px Outfit';
        ctx.textAlign = 'center';
        ctx.fillText(p.id.slice(0, 4), p.x, p.y - 30);
    });

    ctx.restore();
}

let lastTime = 0;
let frames = 0;
let lastFpsTime = 0;

function loop(time: number) {
    const dt = (time - lastTime) / 1000;
    lastTime = time;

    update(dt);
    draw();

    frames++;
    if (time - lastFpsTime > 1000) {
        uiStats.fps.innerText = frames.toString();
        uiStats.playerCount.innerText = players.size.toString();
        frames = 0;
        lastFpsTime = time;
    }

    requestAnimationFrame(loop);
}

start();
