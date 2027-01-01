# Decision log

Add new entries at the end. If a decision is reversed, mark it and link to its replacement instead of deleting it.

## 1. Write the core loop ourselves

**Decision:** No agent framework.
**Why:** The loop is under 100 lines and is the heart of the project. Voice interruption and permissions need exact control over it.
**Cost:** We maintain it.
**Revisit if** we find ourselves rebuilding large parts of a well-maintained framework.

## 2. Stream events from the start

**Decision:** The core yields events instead of returning a finished answer.
**Why:** Voice and live displays need partial results, and this is hard to add later.
**Cost:** Slightly more complicated code and tests.

## 3. Enforce permission outside the model

**Decision:** Tools declare a risk, and code asks the person. The default is no.
**Why:** Models can be mistaken or manipulated, so a prompt is not a security control.
**Cost:** More interruptions, until phase 3 adds finer rules.

## 4. One program now, one service later

**Decision:** Start as a single process. Split out a service in phase 3, not into many microservices.
**Why:** Nothing needs a network boundary yet. The core already avoids depending on any interface, so the split stays cheap.

## 5. Local by default

**Decision:** The default setup uses no paid or cloud service.
**Why:** Cost, privacy, and working without internet.
**Cost:** Small local models make more mistakes than the best hosted ones.

## 6. Apache 2.0 licence

**Decision:** Apache 2.0 instead of MIT or GPL.
**Why:** Anyone can use and build on it, as with MIT, and it adds an explicit patent grant. GPL would require people who distribute modified versions to publish their source, which protects openness but puts some contributors off.
**Cost:** Someone may build a closed product from it.
**Revisit** before accepting many outside contributions. Changing later needs every contributor's agreement.

## 7. Keep the name changeable

**Decision:** The project is called JARVIS, but the spoken name is a setting and the package is `jarvis-assistant`.
**Why:** The name is associated with Marvel. A hobby project is one thing; a commercial product would need legal advice and probably a different name.

## 8. Skills are files, and code keeps their place

**Decision:** A skill is a Markdown file with a short header. Code, not the model, decides which step it is on.
**Why:** Files are easy to read, share and review. In a trial, a 4B model given all the steps at once skipped saving its own decisions, and worked much better when shown one step at a time.
**Cost:** Steps follow the last saved note, so a skill cannot branch freely.
