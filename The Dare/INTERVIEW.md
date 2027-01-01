# Explaining this project

**Hard problem:** shared state with a private view per player. The server owns `world`; `view()` sends each player only their room, text and choice labels.

**Read in order:** `story.js`, `game.js`, `server.js`, `frontend/js/socket.js`, `main.js`.

**Decisions**
- Server-authoritative: a client sends only a choice id, which `choose()` validates.
- First come, first served for the key: Node runs one message handler at a time, so two grabs can't interleave. This stops being true with several server instances.
- Game rules have no networking, so tests call them directly.
- Rooms in memory: simple, but a restart loses every game.

**Limitations:** no reconnect (a refresh loses your seat), one idle player stalls a round, no rate limiting, no Origin check, not deployed.

**Practise:** delete `choose()` and rewrite it; then add a round timer yourself.
