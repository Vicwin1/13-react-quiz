# Quizzy

A playful trivia quiz built with React 19 and Vite. Questions and categories come from the [Open Trivia DB](https://opentdb.com/).

## Features

- Choose a category, difficulty, and 5, 10, or 15 questions.
- Answer multiple-choice questions with a 15-second timer for each.
- See immediate correct/incorrect feedback and your final score.
- Use **1–4** to select an answer and **Enter** to continue.
- Keep your high score and last-used quiz settings in local storage.
- Responsive layout with accessible button controls and live feedback.

## Run locally

```sh
npm install
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

Vite writes the production-ready static site to `dist/`. The folder contains `index.html` and bundled, optimized JavaScript and CSS assets under `dist/assets/`. The preview command serves this built output locally.

## Screenshot

> Screenshot placeholder — add a screenshot of the quiz setup or question screen here.

## What I learned about hooks

- **`useReducer`** is useful when several related values change through coordinated actions. The quiz reducer keeps transitions such as answering, advancing, timing out, and finishing together.
- **`useEffect`** synchronizes the app with external systems: fetching categories/questions and running the countdown interval. Dependencies control when each effect re-runs; cleanup aborts requests and clears timers/listeners.
- **Custom hooks** let `useLocalStorageState` package persistence and reuse it for both the high score and last-used settings.
- **Derived values** such as progress, accuracy, and the best displayed score can be computed from state instead of duplicated, avoiding values that drift out of sync.
