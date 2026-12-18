const socket = io(); let roomId = null, state = null, myId = null, isHost = false;
const $ = id => document.getElementById(id); const show = (id, on) => $(id).classList.toggle('hidden', !on);
function error(msg, where = 'lobbyError') { $(where).textContent = msg || ''; }
function emit(name, data = {}) { return new Promise(resolve => socket.emit(name, data, res => { if (!res?.ok) error(res?.error || 'Something went wrong.', roomId ? 'tableError' : 'lobbyError'); else error('', roomId ? 'tableError' : 'lobbyError'); resolve(res || {}); })); }
socket.on('connect', () => { $('connection').textContent = 'CONNECTED'; myId = socket.id; }); socket.on('disconnect', () => { $('connection').textContent = 'RECONNECTING'; });
$('create').onclick = async () => { const name = $('name').value.trim(); if (!name) return error('Enter your display name.'); const r = await emit('createRoom', { name, settings: { startingStack: $('stack').value, smallBlind: $('sb').value, bigBlind: $('bb').value } }); if (r.ok) { roomId = r.roomId; isHost = true; enterTable(); } };
$('join').onclick = async () => { const name = $('name').value.trim(), code = $('roomcode').value.trim().toUpperCase(); if (!name || !code) return error('Enter your name and room code.'); const r = await emit('joinRoom', { name, roomId: code }); if (r.ok) { roomId = r.roomId; isHost = false; enterTable(); } };
function enterTable() { show('lobby', false); show('table', true); $('roomLabel').textContent = roomId; history.replaceState({}, '', `/${roomId}`); }
const pathCode = location.pathname.split('/').filter(Boolean)[0]; if (pathCode) $('roomcode').value = pathCode.toUpperCase();
$('share').onclick = async () => { const url = location.href; try { await navigator.clipboard.writeText(url); $('share').textContent = '✓ LINK COPIED'; } catch { $('share').textContent = url; } setTimeout(() => $('share').textContent = '↗ SHARE INVITE', 2200); };
$('contribute').onclick = () => emit('contribute', { amount: Number($('betAmount').value) }).then(r => { if (r.ok) $('betAmount').value = ''; });
$('betAmount').addEventListener('keydown', e => { if (e.key === 'Enter') $('contribute').click(); });
document.querySelectorAll('[data-quick]').forEach(b => b.onclick = () => { const me = state?.players.find(p => p.id === myId); const amount = b.dataset.quick === 'all' ? me?.chips : Number(b.dataset.quick); if (amount > 0) emit('contribute', { amount }); });
$('pay').onclick = () => { const amount = $('payoutAmount').value.trim(); emit('payout', { playerId: $('winner').value, amount: amount ? Number(amount) : null }).then(r => { if (r.ok) $('payoutAmount').value = ''; }); };
$('adjust').onclick = () => emit('adjustStack', { playerId: $('adjustPlayer').value, amount: Number($('adjustAmount').value) }).then(r => { if (r.ok) $('adjustAmount').value = ''; });
$('nextRound').onclick = () => emit('nextRound'); $('reset').onclick = () => { if (confirm('Reset everyone to their starting chips and clear the pot?')) emit('resetRoom'); };
function render() { if (!state) return; $('pot').textContent = state.pot.toLocaleString(); $('roundLabel').textContent = `ROUND ${state.round} · BLINDS ${state.smallBlind || '—'} / ${state.bigBlind || '—'}`; $('message').textContent = state.lastAction || state.message; $('playerCount').textContent = `${state.players.length} / 10`; $('playerCountBottom').textContent = `${state.players.length} / 10 PLAYERS`; $('turnLabel').textContent = isHost ? 'DEALER / PLAYER' : 'PLAYER';
 const positions = [[50,8],[80,23],[87,57],[72,84],[50,91],[28,84],[13,57],[20,23],[50,0],[50,98]];
 $('seats').innerHTML = state.players.map((p,i) => { const pos = positions[i]; return `<div class="seat ${p.id===myId?'me':''}" style="left:${pos[0]}%;top:${pos[1]}%;transform:translate(-50%,-50%)"><div class="pname">${escapeHTML(p.name)}${p.id===myId?' (YOU)':''}${!p.connected?' · OFFLINE':''}</div><div class="chips">◉ ${p.chips.toLocaleString()} chips</div><div class="contrib">IN POT: ${p.contributed.toLocaleString()}</div></div>`; }).join('');
 show('dealerControls', isHost); const options = state.players.map(p => `<option value="${p.id}">${escapeHTML(p.name)} — ${p.chips.toLocaleString()}</option>`).join(''); $('winner').innerHTML = options; $('adjustPlayer').innerHTML = options;
}
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
socket.on('state', s => { state = s; isHost = s.hostId === myId; if (!roomId) { roomId = s.id; enterTable(); } render(); });
