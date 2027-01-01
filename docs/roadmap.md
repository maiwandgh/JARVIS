# Roadmap

Each phase ends with something you would use daily. A phase is done when its "done when" test passes, not on a date.

## Now

The current order, which takes the most useful parts of phases 1 to 3 first:

1. **Skills** (built): jobs saved as files and run by name
2. **Money Coach** (built): the first skill, with one task a week and a follow-up
3. **Follow-ups:** reminders and weekly check-ins, so JARVIS speaks first
4. **Files:** find, move and sort, with a preview and undo
5. **Voice:** push-to-talk that works well with a real microphone
6. **Sharing:** other people can add skills

Smart home, camera and 3D wait until these are in regular use.

## Phase 0: Foundation

Core loop, streaming, SQLite memory, permission gate, terminal, tests, documentation.

**Remaining:** use it with a real local model on the maintainer's own machine and record what goes wrong.

## Phase 1: A text assistant worth using

- A small set of scripted conversations that scores how often a model picks the right tool
- Search memory by meaning, using a small local embedding model
- Summaries of older conversations; commands to view, export and erase memory
- Useful low-risk tools: notes, timers, weather

**Done when** you have used it on most days for two weeks, and it recalls at least 9 of 10 test facts asked in different words.

## Phase 2: Voice

- Push-to-talk (**first version built**, using the system voice), then automatic end-of-speech detection, then a wake word
- A more natural local voice
- Interruption: it stops when you speak
- Timing measured at every step

**Done when** a ten-minute spoken conversation works without touching the keyboard, with replies usually starting within 1.5 seconds. One second remains the longer-term target.

## Phase 3: Always-on service and computer control

- Core runs as a background service with an authenticated WebSocket API; terminal and voice become clients
- MCP client, so existing tool servers can be plugged in
- Permission rules per tool, an audit log and isolation for risky tools
- Files, applications and web search on your computer; scheduled tasks

**Done when** two interfaces share one conversation, and a hostile web page in the test suite cannot trigger an unapproved action.

## Phase 4: Home, phone and services

- Smart devices through Home Assistant
- A phone client, starting as an installable web app
- Calendar and email, read-only first
- Events that let JARVIS speak first, with quiet hours

**Done when** "turn off the lights and tell me about tomorrow" works from any room or phone, and locks or alarms always need confirmation.

## Phase 5: Sight

- Images and screenshots in conversation
- Camera frames on request, with a visible indicator; continuous video later
- Room and activity context, opt-in and processed locally

**Done when** you can ask "what is wrong with this?" about your screen or something in your hand.

## Phase 6: 3D interface

- Browser-based 3D scene driven by the assistant's events
- Panels for weather, calendar, devices and 3D models
- Mouse and touch, then hand tracking with a webcam

**Done when** the display is more useful than the terminal for at least three everyday tasks.

## Phase 7: Holographic-style display

- A low-cost reflected-image display (Pepper's ghost) using the phase 6 scene
- Mixed-reality headset support in the browser
- Light-field displays if prices allow

Free-floating images in open air, as in films, are not possible with consumer technology. The aim is the closest useful experience: depth, presence and hand interaction.

**Done when** the same interface runs on a normal screen and at least one display that gives real depth or the illusion of it.

## Order of work

Voice comes before devices because it changes how the core must behave. The service comes before phone and home because both need it. The 3D interface is late because it is only as interesting as what it can show. Phase 6 can start early as a separate prototype if someone wants to lead it.
