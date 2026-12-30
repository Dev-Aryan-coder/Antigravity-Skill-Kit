# Pack: phone apps: Flutter, React Native with Expo, Android, iOS

## Which one
| Need | Take |
|---|---|
| One team, both systems, own design | Flutter |
| Team knows React, many ready device functions | React Native with Expo |
| Deep Android functions, widgets, watch | Kotlin with Jetpack Compose |
| Best Apple feeling, new Apple functions | Swift with SwiftUI |
| Only forms and lists, no store needed | Installable web app |

iOS apps are built on a Mac or in a cloud build service. Say this to the user before choosing.

## Flutter
**Truth:** docs.flutter.dev, api.flutter.dev, pub.dev
**Start:** `flutter doctor`, then `flutter create --empty --platforms=android,ios my_app`
**Checks:** `dart format --set-exit-if-changed .`, `flutter analyze`, `flutter test`, one run on a real cheap phone in profile mode

- Look at the created `pubspec.yaml` and imports: parts that were built in may be own packages in newer versions.
- One way of state for the whole app (Riverpod, Bloc or Provider). Keep the one that is there.
- After `await`, check `mounted` before using `context`.
- Release controllers, listeners and streams in `dispose`.
- Long lists with `ListView.builder`. `const` where possible. No heavy work in `build`. Heavy work in an isolate.
- "Overflowed" stripes: use `Expanded`, `Flexible` or scrolling, and test with large system text.
- `--dart-define` values and everything in the app file can be read by others. Not for secrets.

## React Native with Expo
**Truth:** docs.expo.dev for the **installed SDK**, reactnative.dev
**Start:** `npx create-expo-app@latest my-app`
**Checks:** types, `npx expo lint`, `npx expo-doctor`, tests, a real build and not only Expo Go

- Add packages with `npx expo install`, which picks the fitting version. `npm install` often picks a wrong one.
- A package with native code needs a development build. Expo Go cannot load it.
- Upgrade one SDK at a time.
- Long lists with FlatList or FlashList, with keys and fixed heights if possible.
- Tokens in SecureStore, not AsyncStorage. `EXPO_PUBLIC_` values are public.
- Over-the-air updates change only JavaScript. New native code needs a store release.

## Android with Kotlin
**Truth:** developer.android.com, or the `google` server of `use-docs`
**Start:** Android Studio, "Empty Activity". Versions in `libs.versions.toml`.
**Checks:** `gradlew lint testDebugUnitTest`, `gradlew connectedAndroidTest`, also a release build, because shrinking can break it

- Screen shows state from a ViewModel, events go up. Collect with `collectAsStateWithLifecycle`.
- The system ends the app at any time. Test with "Don't keep activities". Use `rememberSaveable` and stored data.
- Room or network never on the main thread. WorkManager for work that must finish.
- Content may lie under the system bars. Handle insets.
- `targetSdk` has a yearly deadline at Google Play. Read the current one.

## iOS with Swift
**Truth:** developer.apple.com/documentation
**Start:** Xcode, App, SwiftUI
**Checks:** `xcodebuild test`, Instruments for leaks, dynamic type, VoiceOver

- UI on the `MainActor`. Take warnings about data races seriously, they become errors in the newer language mode.
- `@State` belongs to the view, `@Observable` models for shared state.
- `[weak self]` in closures that are kept.
- Tokens in the Keychain. Explain every permission in `Info.plist`, or the app stops.

## All phone apps
- Offline, slow network, app in the background, call during use, rotated screen, dark mode, large text, small phone.
- Ask for a permission when it is needed, and work without it.
- The server must accept old app versions for months. Plan a "please update" screen.
- Keep the signing key in two safe places.
- Before the store: privacy text, data questions, a test account for the reviewer, account deletion inside the app, rules for digital payments. Read the current store rules.
- Crash reports from the first test version on.
