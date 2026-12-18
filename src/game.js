const makeId = () => Math.random().toString(36).slice(2, 8).toUpperCase();
function newRoom(hostName, settings = {}) {
  const startingStack = Math.max(1, Number(settings.startingStack) || 1000);
  return { id: makeId(), hostId: null, players: [], pot: 0, round: 1,
    startingStack, message: 'Waiting for friends to join.', smallBlind: Math.max(0, Number(settings.smallBlind) || 0),
    bigBlind: Math.max(0, Number(settings.bigBlind) || 0), lastAction: null };
}
function addPlayer(room, socketId, name, host = false) {
  name = String(name || '').trim().slice(0, 18);
  if (!name) throw new Error('Enter a display name.');
  if (room.players.length >= 10) throw new Error('This table is full (10 players maximum).');
  if (room.players.some(p => p.name.toLowerCase() === name.toLowerCase())) throw new Error('That name is already taken.');
  room.players.push({ id: socketId, name, chips: room.startingStack, contributed: 0, folded: false, connected: true, isHost: host });
  room.message = `${name} joined the table.`;
}
function contribute(room, playerId, amount) {
  const p = room.players.find(x => x.id === playerId);
  if (!p) throw new Error('Player not found.');
  const value = Number(amount);
  if (!Number.isSafeInteger(value) || value < 1) throw new Error('Enter a whole number of chips greater than zero.');
  if (value > p.chips) throw new Error('Not enough chips.');
  p.chips -= value; p.contributed += value; room.pot += value;
  room.lastAction = `${p.name} put ${value.toLocaleString()} chips into the pot.`;
  room.message = room.lastAction;
}
function payout(room, playerId, amount) {
  const p = room.players.find(x => x.id === playerId);
  if (!p) throw new Error('Player not found.');
  const value = amount == null ? room.pot : Number(amount);
  if (!Number.isSafeInteger(value) || value < 1 || value > room.pot) throw new Error('Payout must be a whole number between 1 and the pot total.');
  p.chips += value; room.pot -= value;
  room.lastAction = `Dealer awarded ${value.toLocaleString()} chips to ${p.name}.`;
  room.message = room.lastAction;
}
function adjustStack(room, playerId, amount) {
  const p = room.players.find(x => x.id === playerId);
  if (!p) throw new Error('Player not found.');
  const value = Number(amount);
  if (!Number.isSafeInteger(value) || value === 0 || !Number.isSafeInteger(p.chips + value) || p.chips + value < 0) throw new Error('Enter a valid positive or negative whole-chip adjustment.');
  p.chips += value;
  room.message = `${p.name}'s stack adjusted by ${value > 0 ? '+' : ''}${value.toLocaleString()}.`;
  room.lastAction = room.message;
}
function nextRound(room) {
  room.round++; room.players.forEach(p => { p.contributed = 0; p.folded = false; });
  room.message = `Round ${room.round} started. Deal physical cards and use the app to track chips.`;
  room.lastAction = null;
}
function publicState(room, viewerId) {
  return { id: room.id, players: room.players.map(p => ({ ...p, isMe: p.id === viewerId })), pot: room.pot,
    round: room.round, startingStack: room.startingStack, message: room.message, lastAction: room.lastAction,
    hostId: room.hostId, smallBlind: room.smallBlind, bigBlind: room.bigBlind };
}
module.exports = { newRoom, addPlayer, contribute, payout, adjustStack, nextRound, publicState };
