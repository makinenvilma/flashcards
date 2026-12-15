# Flashcards

A mobile app for practising Finnish to English vocabulary. Shows one word at a time,
reveals the translation on a button press, and navigates the deck with arrow buttons.

## Status

Runs on iOS and Android. One screen, 52 words.

Implemented:

- One card at a time, showing the Finnish word
- Button to show and hide the translation
- Direction switch: Finnish → English or English → Finnish
- Arrow buttons and left/right swipes for navigating the deck, wrapping around at the ends
- Category picker (food and drink, animals, nature, home, colours, or all)
- Position in the deck under the arrows, e.g. "3 / 11"
- Remembers the category and card between launches (AsyncStorage)
- Button to mark a word as known, saved between launches
- Shuffle button for the current category (the order is not saved)
- "Only unknown words" mode, with a message when every word is known
- Progress bar showing how many words of the category are known
- Follows the system light or dark mode

Not implemented:

- Words are hardcoded in `src/data/words.ts` (52 words)
- Adding custom cards

## Tech

React Native 0.79, React 19 and TypeScript. No navigation library, state library or
backend. `App.tsx` holds the state in two `useState` hooks and renders the
`Flashcard` and `NavButtons` components from `src/components/`. Dark mode uses `useColorScheme` and follows the system setting.

Requires Node 18 or newer. iOS builds also require Ruby and CocoaPods, installed
through the included Gemfile.

## Running it

```bash
git clone https://github.com/makinenvilma/flashcards.git
cd flashcards
npm install
npm start
```

In a second terminal:

```bash
npm run android
```

For iOS, install the pods first:

```bash
bundle install
bundle exec pod install --project-directory=ios
npm run ios
```

## Checks

```bash
npm test           # Jest tests in __tests__/
npm run lint       # ESLint
npm run typecheck  # TypeScript, no output files
```

GitHub Actions runs all three on every push to `main` and on pull requests
(`.github/workflows/ci.yml`).

## Layout of the code

```
App.tsx                 the app: state and screen layout
src/components/         Flashcard, NavButtons, CategoryPicker and ProgressBar
src/data/words.ts       the word list
src/data/categories.ts  the categories
src/types.ts            the Card and Category types
src/storage.ts          saving and loading progress with AsyncStorage
src/utils/shuffle.ts    Fisher–Yates shuffle
src/hooks/useSwipe.ts   swipe gestures with PanResponder
index.js                registers App with React Native
app.json                app name and display name (Flashcards)
__tests__/              tests for App, Flashcard and the word data
android/                native Android project
ios/                    native iOS project and Podfile
```

## Next up

1. Screen for adding cards
2. Save the deck on the device
3. Shuffle, and showing difficult words more often
