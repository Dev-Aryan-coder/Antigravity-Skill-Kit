# Pack: games, 3D, C and C++, small devices, blockchain

## Games: which engine
| Need | Take |
|---|---|
| 2D, small team, free licence | Godot |
| Phone game, many ready parts, 2D and 3D | Unity |
| Large realistic 3D | Unreal |
| In the browser | Phaser for 2D, Three.js or Babylon.js for 3D |

**Truth:** docs.godotengine.org, docs.unity3d.com, dev.epicgames.com/documentation, threejs.org/docs. Choose the installed version on the page. Read the current licence terms.

- First a playable grey-box version of the main loop. Pictures later.
- Movement times frame time. Physics in the fixed step, input in the frame step.
- Reuse bullets and enemies instead of creating them. Measure on the weakest target device.
- Balance numbers in data files, not in code. Saved games have a version number.
- Online: the server decides. Never trust position, score or purchases from the client.

**Godot:** GDScript with types. Signals upwards, calls downwards. Commit `.import` files and `.uid` files, ignore `.godot/`. Names of version 3 do not work in 4.
**Unity:** commit `.meta` files. Visible settings with `[SerializeField] private`. No `Find` or `GetComponent` per frame. Check which input and render system the project uses. An AI cannot click in the editor: give the user exact steps, or write an editor script.
**Unreal:** core in C++, design in Blueprints. `UPROPERTY` on object pointers, or they are removed. Large files with Git LFS or Perforce.
**Three.js:** release geometry, material and texture. Limit the pixel ratio. Compressed glTF models. Stop when the tab is hidden, and respect reduced motion.
**Checks:** rules without the engine, a start test of each scene, frame time, memory after ten level changes, a stranger who plays without help.

## C and C++
**Truth:** cppreference.com, cmake.org, the compiler's manual
**Start:** CMake with presets, vcpkg or Conan for packages, C++20 or what the project says
- No bare `new` and `delete`. `unique_ptr`, containers, RAII for files and locks.
- `string_view` and `span` do not own. Do not return them to local data.
- All warnings on, as errors in CI. Undefined behaviour can work today and break tomorrow.
- C: check every length, `snprintf` instead of `sprintf`, one clear owner for each piece of memory.
**Checks:** GoogleTest or Catch2, address and undefined-behaviour sanitizers, thread sanitizer separately, clang-tidy, fuzzing for everything that reads files.

## Small devices: Arduino, ESP32, STM32, Raspberry Pi
**Truth:** docs.espressif.com, docs.arduino.cc, the data sheet of the exact part. Never invent a pin or register.
**Start:** PlatformIO or the maker's tools. On a Raspberry Pi: Python with a system service.
- Ask first: exact board, voltage, power source, parts, wiring. 5 V on a 3.3 V pin destroys it.
- No long `delay`. Interrupts short, shared values `volatile` and protected.
- Watchdog, reconnecting with growing pauses, stored values that survive power loss.
- MQTT with encryption, own key per device, last-will message.
- Updates over the air: signed, with a way back to the old program.
- Mains voltage, batteries, heating and motors need a person with knowledge. Say so.
**Checks:** rules tested on the computer, 48 hours running, network off, power off in the middle of writing.

## Blockchain
Ask first whether a normal database would do. It usually does.
**Truth:** docs.soliditylang.org, getfoundry.sh, docs.openzeppelin.com
- OpenZeppelin parts of the installed main version. Fixed compiler version.
- Check, change own state, only then call outside. Protection against re-entry.
- The price must not come from a single exchange pool. Block time is not random.
- Published code cannot simply be changed. Test network, full tests with fuzzing and invariants, Slither, and an outside audit **before real money**.
- Never put a private key into the project, a command or the chat. The user signs, not the AI.
