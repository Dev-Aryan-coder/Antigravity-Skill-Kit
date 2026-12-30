# Choose the stack

The best stack is the simplest one that meets the needs and that the user or team can maintain.

## Order of choice
1. What already exists in the project or what the user knows. Keep it unless it cannot do the job.
2. What the platform requires (an editor extension, a phone app, a game engine).
3. A common, well-documented, maintained choice. Popular tools have more answers and fewer surprises.
4. New or unusual tools only for a need that the others cannot meet. Say which need.

## Usual starting points

| Project | Simple starting point | Move up when |
|---|---|---|
| Information or landing page | Static site | Content is edited often by others |
| Web app with accounts | One full-stack app and one relational database | Separate teams or clients need their own API |
| API for several clients | One backend, one relational database | A part has clearly different load |
| Phone app | Cross-platform framework, or an installable web app | Heavy device features need native code |
| Desktop tool | Web technology in a desktop shell, or the system's own toolkit | Size or speed matters |
| Browser or editor extension | The platform's official template | |
| Script or automation | One file in Python or Node.js | Others must run it |
| AI feature | A normal app that calls a model API from its server | Search over many documents is needed |
| Data analysis | Python with a notebook, then a script | It runs on a schedule |
| Game | A known engine that fits 2D or 3D | |

## Rules of thumb
- One program and one database first. Split into services only for a measured reason.
- Use a relational database unless the data clearly does not fit.
- Do not build your own sign-in security, payments, encryption or rich text editor. Use a trusted library or service.
- Store files in file storage, not in the database.
- Check before choosing: is it maintained, does it support this system and version, what does it cost at 10 and at 1,000 users, and how hard is it to leave?
- Free hosting often sleeps, deletes data or has limits. Read the current official page.

Compare at most three options in a table with: fits the needs, known by the user, cost, risk. Recommend one. Then use the `use-stack` skill: it has the pack for the chosen technology, tested start commands and current versions. Never choose a version from memory.
