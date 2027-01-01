# The Dare — Project Architecture

## Why this structure
No framework on the frontend, on purpose — the point of this project (for
your portfolio) is proving you understand what frameworks like React
usually do *for* you: a state store, a router, DOM updates driven by state
changes. Building that by hand, cleanly, is a stronger signal than using
React here would be.

```
the-dare/
├── frontend/            ← built now
│   ├── index.html
│   ├── css/
│   │   ├── tokens.css       (design tokens: colors, type, spacing — one
│   │   │                     source of truth, nothing else hardcodes a color)
│   │   ├── base.css         (resets + global rules)
│   │   ├── components.css   (buttons, choice list, vignette)
│   │   └── screens.css      (per-screen layout)
│   └── js/
│       ├── main.js          (entry point — wires store + router + socket)
│       ├── state.js         (tiny observable store — subscribe/publish,
│       │                     the "poor man's React" piece)
│       ├── router.js         (swaps which screen renders into #app)
│       ├── socket.js         (WebSocket wrapper — real connection)
│       ├── screens/
│       │   ├── join.js       (enter name + room code)
│       │   ├── lobby.js      (waiting room, shows joined players)
│       │   ├── scene.js      (the actual story screen + choices)
│       │   └── ending.js     (survived / caught)
│       └── ui/
│           └── vignette.js   (tension-based lighting effect)
│
└── backend/              ← Node + ws (src/: story, game, server)
```

## How frontend/backend connect
`socket.js` is the only file that touches WebSockets; the server is `backend/src/server.js`.

## State flow (how a screen actually updates)
1. User taps a choice button
2. Screen calls `socket.send({ type: "choice", choiceId })`
3. `socket.js` resolves and calls back with a new scene
4. That callback updates `state.js`
5. `state.js` notifies subscribers → `router.js` re-renders the current screen
   with the new state

This one-way flow (action → state update → re-render) is the same core
idea React/Redux automate for you — you're just doing it by hand here.
