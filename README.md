# River Club — Virtual Poker Chip Manager

A modular real-time chip tracker for in-person Texas Hold'em games. Keep using your own physical deck of cards; River Club does **not** shuffle, deal, or evaluate cards. It replaces physical poker chips by tracking player stacks, contributions, and the shared pot across everyone's phones.

## Features
- Host a private room and share one room URL with friends.
- Live chip-stack and pot synchronisation with Socket.IO.
- Each player can contribute a custom amount or use quick-bet / all-in buttons.
- Host-only pot payouts, stack adjustments (rebuys/corrections), next-round control, and full reset.
- Up to 10 players; mobile-friendly layout; no accounts required.
- Play chips only; no payments or real-money functionality.

## Run locally
1. Install Node.js 20 or newer.
2. In this folder run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Deploy for a shareable internet link
Deploy this folder as a Node web service on a host supporting persistent WebSockets (such as Render, Railway, or Fly.io). Build command: `npm install`; start command: `npm start`. Share the deployed room URL after creating a table. The service must remain running while you play; rooms are stored in memory and are lost if the server restarts.

## Modules
- `src/game.js` — room state, stacks, chip contributions, payouts, adjustments and round management.
- `src/server.js` — Express, Socket.IO, room lifecycle and host permissions.
- `public/index.html` — app structure.
- `public/style.css` — responsive visual design.
- `public/app.js` — client state, live rendering and controls.

## In-person game flow
1. Host creates a table and shares the link.
2. Everyone joins on their phone using their display name.
3. Deal physical cards as usual.
4. Each player enters the number of chips they are betting/calling and taps **Add to pot**. The same pot and remaining stacks update for everyone.
5. At showdown, the host selects the winner and pays out the pot. Use partial payouts for split pots by paying each winner their share.
6. Host starts the next round. Player stacks carry over.

This is a chip ledger, not an automated poker rules engine: players and the in-person dealer determine the legal bet amounts, action order, winners and side-pot splits. The host can make stack corrections as needed.
