# Balls in the Air

A visual task management tool where tasks grow over time until you "bump" them. Think of it as a live todo list that keeps important recurring tasks visible.

**[Try it live →](https://kristiandupont.github.io/balls-in-the-air/)**

![balls-in-the-air](https://github.com/user-attachments/assets/de2e3290-5dde-4434-aa8f-96c7c27802bc)


## How it works

- Each task is represented as a growing ball
- Each task has an expected frequency; the ball grows from a 20px radius to a 150px radius over that period, and keeps growing (up to 200px) after it is overdue
- Balls past an 80px radius also show how long ago they were last bumped, and switch to "3d overdue" once the frequency has elapsed
- An overdue ball fills with a light tint of its own color
- Click a task to see its details and "bump" it (reset the timer); the pencil button opens the editor
- Drag tasks around the arena
- Tasks bounce off each other using physics simulation

## Using it in another app

The renderer and the logic behind it are also an npm package, for apps that store the balls themselves and have their own UI for editing and bumping them. It requires [Crank.js](https://crank.js.org/) 0.7.

```tsx
import { BallArena, type Ball } from "balls-in-the-air";

// Fills its parent element. Has no background and needs no stylesheet.
<BallArena
  balls={balls} // your own objects, as long as they have the Ball fields
  selectedId={selectedId} // optional: draws this ball as selected
  onBallClick={(ball) => openDialog(ball)} // receives your object
  onBackgroundClick={() => closeDialog()} // optional
/>;
```

A `Ball` has `id`, `name`, `lastBumped` (a timestamp), `frequencyDays`, and optionally `hue` (0–360) and `textScale` (0.5–2). The arena never modifies the objects it is given, and keeps each ball's position across re-renders by `id`. To bump a ball, set its `lastBumped` to `Date.now()` and render the arena with the new list.

The rules for when a ball is due, and how big it is, are exported separately, without the renderer:

```ts
import {
  isOverdue,
  overdueBalls, // the overdue balls, longest overdue first
  nextDueTime, // when the next ball becomes overdue, for a single timer
  bumpStats, // count, average and longest interval, on-time and late bumps
} from "balls-in-the-air/model";
```

`bumpStats` takes a bump log of `{ at, frequencyDays }` records, where `frequencyDays` is the ball's frequency when it was bumped. Every function that depends on the time takes an optional `now` as its last argument.

## Development

```bash
npm install
npm run dev        # the GitHub Pages app
npm test           # unit tests for the model
npm run lint       # oxlint, including type-aware rules
npm run build:lib  # the npm package, into dist-lib
```

`src/lib` is the package: `BallArena`, the simulation in `src/lib/simulation`, and the model in `src/lib/model`. `src/app` is the GitHub Pages app, which imports the package by its name (`balls-in-the-air`) the same way other apps do; `vite.config.ts` and `tsconfig.json` map that name to `src/lib`.

## Deployment

The app automatically deploys to GitHub Pages on push to `main`. It's a static frontend-only app built with [Vite](https://vite.dev/) and [Crank.js](https://crank.js.org/).
