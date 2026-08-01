# AI Notes

## How I used AI

I used Claude throughout this assignment as a kind of pair-programming partner. It helped me think through the architecture before I started writing code, reviewed my approach at each step, generated boilerplate for repetitive stuff (routes, middleware skeletons, etc.), and helped debug a couple of issues I ran into (the uuid/Jest thing especially — more on that below).

To be clear though,  I didn't just copy-paste whatever it gave me. I went through everything, questioned choices I didn't agree with, adjusted things to fit what I actually wanted, and tested it myself before considering it "done." Anywhere the suggestion felt like overkill for this assignment, I pushed back and scoped it down (or asked it to explain the trade-off so I could decide). The implementation decisions — what to build, how much to build, when to stop,  were mine.

## What I wrote myself

The overall direction of the project was mine from the start: the folder structure, which features to include beyond the base requirements, how the layers (routes/controllers/services/repositories) should talk to each other, and where to draw the line on scope. I made the calls on things like using JWT vs something simpler, going with integer cents instead of floats, and when to stop adding features and just ship it.

I also did the actual integration work and wiring pieces together, running the app locally, hitting endpoints with curl to sanity check behavior, and deciding when something was actually working vs just looked right on paper. Even the smaller utility functions I read through and adjusted rather than trusting blindly, partly because I wanted to actually understand what was in my own submission.

## AI-generated vs developer-written parts

Being honest about the split, since this is basically the point of this file:

AI-generated (Claude):
- initial boilerplate for routes/controllers/middleware — the repetitive scaffolding, not the decisions behind it
- repository CRUD methods, which are pretty similar across resources (findAll/findById/create/update pattern)
- the zod validation schemas, once I told it what fields and rules I wanted
- test case ideas, especially edge cases for the money conversion logic I hadn't thought of (the floating point drift case in particular)
- debugging guidance — most usefully for the uuid ESM/Jest error, where I knew *something* was wrong with module resolution but hadn't hit that specific error before

Written/decided by me:
- architecture decisions (layering, storage strategy, versioning approach)
- business logic (ownership rules, idempotency behavior, soft delete semantics)
- security-related decisions (JWT expiry, not adding refresh tokens, error messages that avoid leaking user existence)
- what to prioritize given the time I had
- validation rules and what counts as valid input, even though Claude wrote the schema syntax
- how data flows between layers
- final integration and making sure it all actually works end to end, not just "looks right"

## What I validated, tested, or changed — and why

I didn't take any generated code at face value. A few concrete examples:

- Every endpoint got manually tested with Postman before I trusted it — the AI-suggested code running without errors isn't the same as it actually behaving correctly, especially for stuff like the totals calculation where a wrong `reduce` could silently give a plausible-but-wrong number.
- The first pass used `description` as the field name, but the assignment spec said `title` plus a `date` field — I caught the mismatch by re-reading the original assignment email against what had been built, and had it fixed specifically, without letting it touch anything else in the process.
- I deliberately scoped testing down from what was initially suggested. A more "complete" test suite (mocking the file system, testing every middleware branch) was on the table, but I decided unit tests for money math + integration tests for the core flows was the right amount for a 4-hour-scoped assignment, not exhaustive coverage for its own sake.
- Ran into a real Jest failure where `uuid` (ESM-only now) couldn't be parsed by Jest's default CommonJS loader. Verified the error was actually a module-resolution issue and not a code bug, then had it fixed with a small test-only mock using Node's built-in `crypto.randomUUID()` — I checked that this didn't change actual UUID behavior anywhere in the app, only how tests resolve the import.
- Went back and re-read the audit logging code specifically to check what happens if the audit write itself fails — decided I wanted that to fail the whole request rather than silently swallow the error, since this is expense/money data.

## AI suggestions I decided not to use

- Cursor-based pagination instead of offset-based. Technically "more correct" for large datasets, but this is a JSON-file-backed assignment API — cursor pagination would've added real complexity for zero practical benefit here. Went with offset (`page`/`limit`) instead.
- Refresh token rotation for auth. Would mean extra storage, revocation logic, more surface area to get wrong — not worth it for a single-owner-resource API with short-lived JWTs and no real security stakes.
- A fuller error-code enum/taxonomy system for the error handler. One `AppError` class with a `statusCode` and a `code` string was enough; a whole enum system felt like structure for structure's sake at this size.
- Auto-deduping expenses by comparing description/amount/timestamp instead of requiring an explicit idempotency key. Rejected this because two genuinely identical expenses (two coffees, same day, same price) would get wrongly treated as duplicates. Went with explicit client-supplied keys instead, same as how Stripe does it.

## Why I went beyond the assignment

The assignment says 4 hours, but I had 48. Rather than stopping at the bare CRUD version, I treated it as a chance to show how I'd actually approach a small backend service in a real job, not just how fast I can hit the listed requirements.

So I added things that weren't asked for but felt like reasonable defaults for any API touching money and user data: JWT auth with bcrypt so expenses are actually tied to a real user, ownership checks so one user can't see or delete another's expenses, proper request validation instead of trusting the request body, and centralized error handling so failures come back as consistent JSON instead of stack traces.

Money handling was the one I cared about most — storing amounts as integer cents instead of floats, because floating point math on currency is a well-known way to get subtly wrong totals. Idempotency keys were added because duplicate POSTs from retried requests are a real problem in any API that can be hit over a flaky connection, not just theoretical. Soft delete instead of hard delete because for expense data, being able to see what was deleted and when is usually more useful than actually losing it. And audit logging on create/delete because tracking who changed what is a normal thing in systems that deal with anything financial-adjacent.

None of this is meant to look like I built some huge enterprise system, it's still a small JSON-file-backed API for a take-home assignment. But I wanted the decisions behind it, and how I used AI to get there, to reflect how I'd actually work on a real one.