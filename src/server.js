const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const game = require('./game');
const app = express(); const server = http.createServer(app); const io = new Server(server);
app.use(express.static(path.join(__dirname, '..', 'public')));
const rooms = new Map(); const memberships = new Map();
function emitRoom(room) { room.players.forEach(p => io.to(p.id).emit('state', game.publicState(room, p.id))); }
function roomFor(socket) { const id = memberships.get(socket.id); const room = rooms.get(id); if (!room) throw new Error('Room not found.'); return room; }
function hostOnly(socket, room) { if (room.hostId !== socket.id) throw new Error('Only the host/dealer can do that.'); }
function reply(cb, fn) { try { const result = fn(); if (result?.room) emitRoom(result.room); cb?.({ ok: true, ...(result?.data || {}) }); } catch (e) { cb?.({ ok: false, error: e.message }); } }
io.on('connection', socket => {
  socket.on('createRoom', ({ name, settings }, cb) => reply(cb, () => { const room = game.newRoom(name, settings); room.hostId = socket.id; game.addPlayer(room, socket.id, name, true); rooms.set(room.id, room); memberships.set(socket.id, room.id); socket.join(room.id); emitRoom(room); return { data: { roomId: room.id } }; }));
  socket.on('joinRoom', ({ roomId, name }, cb) => reply(cb, () => { const room = rooms.get(String(roomId || '').toUpperCase()); if (!room) throw new Error('Room not found. Check the invite link.'); game.addPlayer(room, socket.id, name); memberships.set(socket.id, room.id); socket.join(room.id); emitRoom(room); return { data: { roomId: room.id } }; }));
  socket.on('contribute', ({ amount }, cb) => reply(cb, () => { const room = roomFor(socket); game.contribute(room, socket.id, amount); return { room }; }));
  socket.on('payout', ({ playerId, amount }, cb) => reply(cb, () => { const room = roomFor(socket); hostOnly(socket, room); game.payout(room, playerId, amount); return { room }; }));
  socket.on('adjustStack', ({ playerId, amount }, cb) => reply(cb, () => { const room = roomFor(socket); hostOnly(socket, room); game.adjustStack(room, playerId, amount); return { room }; }));
  socket.on('nextRound', cb => reply(cb, () => { const room = roomFor(socket); hostOnly(socket, room); game.nextRound(room); return { room }; }));
  socket.on('resetRoom', cb => reply(cb, () => { const room = roomFor(socket); hostOnly(socket, room); room.pot = 0; room.round = 1; room.players.forEach(p => { p.chips = room.startingStack; p.contributed = 0; p.folded = false; }); room.message = 'All stacks and the pot have been reset.'; room.lastAction = null; return { room }; }));
  socket.on('disconnect', () => { const id = memberships.get(socket.id); memberships.delete(socket.id); const room = rooms.get(id); if (!room) return; const p = room.players.find(x => x.id === socket.id); if (p) p.connected = false; room.message = `${p?.name || 'A player'} disconnected.`; emitRoom(room); setTimeout(() => { const current = rooms.get(id); if (current && current.players.every(x => !x.connected)) rooms.delete(id); }, 3600000); });
});
const port = process.env.PORT || 3000; server.listen(port, () => console.log(`River Club chip manager running on ${port}`));
