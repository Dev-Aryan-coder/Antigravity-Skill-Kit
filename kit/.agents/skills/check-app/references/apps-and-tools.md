# Phone, desktop, extensions, games, command line, libraries

## Phone apps
- Decide: oldest system version, offline behaviour, permissions and when to ask (at the moment of need, and it must work after "no").
- Bugs: keyboard covers the field, content under the notch, back button closes the app, state lost when the system stops it, large text cuts labels, rotation.
- Old versions stay installed for months, so the server must still understand them.
- Store rules, privacy forms, account deletion, signing keys (a lost key can block updates) and review time: read the current official rules early.
- Check on a real, older phone: slow network, call in the middle, low battery mode, update from the last version.

## Desktop apps
- User files belong in the system's user folders, not beside the program. Paths with spaces and other languages.
- Install, update, remove and signing. Without signing, systems show warnings.
- Web shells: pages must not get full system access. Expose a few small functions.
- Check: no admin rights, two screens, scaling 125% and 150%, second start, wake from sleep.

## Browser and editor extensions
- First prove that the platform allows the key function.
- Ask for the fewest permissions and explain each one. Do nothing slow at start.
- Do not break other extensions or the user's settings. Clean up on removal.
- Check in a clean profile, with no folder open, with several windows, light and dark themes, and as the packed file, not only in development mode.

## Games and 3D
- Build one fun minute first with simple shapes. Pictures come later.
- Movement uses time passed, not frames, so it is the same on fast and slow machines.
- Pause, lost focus, restart, saving, changed controls, sound off.
- Check the frame rate on a weak machine and memory after 20 minutes.

## Command-line tools
- `--help`, clear errors, exit code 0 only for success, results to stdout and messages to stderr.
- Show what will be changed (`--dry-run`) and ask before deleting. Running twice is safe.
- Check: no arguments, wrong path, spaces, pipe, Ctrl+C, other operating systems.

## Libraries and packages
- Small public surface, examples that are run as tests, types.
- Version numbers tell the truth: breaking change means a new major version.
- Check the packed file by installing it in an empty project.

## Hardware and small devices
- Power loss at any moment, noisy sensors, clock wrong, no network, limited memory.
- Safe state when something fails. Anything that heats, moves or uses mains power needs a qualified person.
