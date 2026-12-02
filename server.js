// Critter Clash server: serves the game page and relays live game rooms over WebSockets.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const PAGE = fs.readFileSync(path.join(__dirname, 'index.html'));
const MAX_PRESENCE = 8192;      // bytes of JSON per player
const MAX_PEERS_PER_ROOM = 300;
const MAX_ROOMS = 5000;

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/' || url === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
    return res.end(PAGE);
  }
  if (url === '/health') { res.writeHead(200); return res.end('ok'); }
  res.writeHead(404); res.end('Not found');
});

const wss = new WebSocketServer({ server, maxPayload: 16 * 1024 });
const rooms = new Map(); // name -> { name, peers: Map(id -> peer), timer }

function broadcastPeers(room) {
  if (room.timer) return;
  room.timer = setTimeout(() => {
    room.timer = null;
    const msg = JSON.stringify({ t: 'peers', list: [...room.peers.values()].map(p => ({ peer: p.id, presence: p.presence })) });
    for (const p of room.peers.values()) if (p.ws.readyState === 1) p.ws.send(msg);
  }, 80);
}

const ROOM_RE = /^[a-z0-9][a-z0-9_.-]{0,47}$/;
const TOPIC_RE = /^[a-z][a-z0-9_.-]{0,47}$/;
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);

wss.on('connection', ws => {
  let room = null, me = null, count = 0, windowStart = Date.now();
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', buf => {
    if (Date.now() - windowStart > 1000) { windowStart = Date.now(); count = 0; }
    if (++count > 60) return; // simple flood guard
    let m; try { m = JSON.parse(buf); } catch { return; }
    if (m.t === 'ping') return;

    if (m.t === 'join' && !room) {
      const name = String(m.room || '');
      if (!ROOM_RE.test(name)) return ws.close();
      let r = rooms.get(name);
      if (!r) {
        if (rooms.size >= MAX_ROOMS) return ws.close();
        r = { name, peers: new Map(), timer: null };
        rooms.set(name, r);
      }
      // Resume an earlier identity after a dropped connection, if the secret key matches.
      let old = typeof m.peer === 'string' ? r.peers.get(m.peer) : null;
      if (old && old.key !== m.key) old = null;
      if (!old && r.peers.size >= MAX_PEERS_PER_ROOM) return ws.close();
      me = { id: old ? old.id : crypto.randomBytes(6).toString('hex'), key: old ? old.key : crypto.randomBytes(12).toString('hex'), ws, presence: {} };
      if (isObj(m.presence) && JSON.stringify(m.presence).length <= MAX_PRESENCE) me.presence = m.presence;
      if (old) { try { old.ws.terminate(); } catch {} }
      r.peers.set(me.id, me);
      room = r;
      ws.send(JSON.stringify({ t: 'hello', peer: me.id, key: me.key }));
      broadcastPeers(r);
      return;
    }
    if (!room) return;

    if (m.t === 'pr' && isObj(m.p)) {
      const next = { ...me.presence };
      for (const k of Object.keys(m.p).slice(0, 40)) {
        if (m.p[k] === null) delete next[k]; else next[k] = m.p[k];
      }
      if (JSON.stringify(next).length > MAX_PRESENCE) return;
      me.presence = next;
      broadcastPeers(room);
    } else if (m.t === 'ev' && typeof m.topic === 'string' && TOPIC_RE.test(m.topic)) {
      const msg = JSON.stringify({ t: 'ev', topic: m.topic, data: m.data, peer: me.id });
      for (const p of room.peers.values()) if (p.ws.readyState === 1) p.ws.send(msg);
    }
  });

  ws.on('close', () => {
    if (!room || !me || room.peers.get(me.id) !== me) return;
    room.peers.delete(me.id);
    if (!room.peers.size) { clearTimeout(room.timer); rooms.delete(room.name); }
    else broadcastPeers(room);
  });
});

// Drop dead connections so players who closed their tab disappear from the lobby.
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false; ws.ping();
  }
}, 25000);

server.listen(PORT, () => console.log(`Critter Clash running on http://localhost:${PORT}`));
