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
  colors={(ball, { selected, overdue }) => colorsFor(ball)} // optional, see below
  shadow={false} // optional, default true: a drop shadow around each ball (an SVG filter, so it also works in WebKit)
/>;
```

The arena sets no font family, so the text uses the font of the element it is in. The font size of each ball's text is computed from the ball's radius.

### Colours

`colors` is called for every ball on every render, with your object and `{ selected, overdue }`, where `overdue` is `isOverdue(ball)`. It returns a `BallColors` object:

- `surface`: the ball's face
- `stroke`: the outline, and the crescent inside it at 15% opacity
- `text`: the name and the age label

Without `colors`, the arena uses `defaultBallColors`: the ball's `hue` on white, and on a light tint of the hue when overdue. The values are put into inline styles unchanged, so any CSS colour works, including `var(--name)` and `currentColor`. Colour changes are animated with CSS transitions, also when only the value of a CSS variable changes.

```tsx
import { BallArena, defaultBallColors, type BallColors } from "balls-in-the-air";

// Greys, with one accent colour for overdue balls
const colors = (ball, { selected, overdue }): BallColors => ({
  surface: "var(--bg)",
  stroke: overdue ? "var(--accent)" : selected ? "var(--fg)" : "var(--grey)",
  text: overdue ? "var(--accent)" : "var(--fg)",
});

// Or change only part of the default
const tinted = (ball, state) => ({
  ...defaultBallColors(ball, state),
  surface: "transparent",
});
```

### Updates

The arena re-renders on its own only when a ball will look different: when its radius has grown by half a pixel, when its age label ("3d ago") changes, or when it becomes overdue. It sets one timer for the earliest of these, and none while the page is hidden. Rendering it with a new `balls` list updates the radius and colours immediately.

A `Ball` has `id`, `name`, `lastBumped` (a timestamp), `frequencyDays`, and optionally `hue` (0–360) and `textScale` (0.5–2). The arena never modifies the objects it is given, and keeps each ball's position across re-renders by `id`. To bump a ball, set its `lastBumped` to `Date.now()` and render the arena with the new list.

The rules for when a ball is due, and how big it is, are exported separately, without the renderer:

```ts
import {
  isOverdue,
  overdueBalls, // the overdue balls, longest overdue first
  nextDueTime, // when the next ball becomes overdue, for a single timer
  bumpStats, // count, average and longest interval, on-time and late bumps
  ageLabel, // the label under a ball's name, or null when none is shown
  nextVisibleChange, // when a ball next looks different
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
