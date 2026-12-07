/** @jsxImportSource @b9g/crank */

import "./style.css";
import { renderer } from "@b9g/crank/dom";
import { TaskController } from "./TaskController";
import { exportBalls } from "./storage";
import type { Context } from "@b9g/crank";

function* Home(this: Context) {
  let helpCardVisible = false;

  const showHelpCard = () =>
    this.refresh(() => {
      console.log("showHelpCard");
      helpCardVisible = true;
    });

  const hideHelpCard = () =>
    this.refresh(() => {
      helpCardVisible = false;
    });

  for ({} of this) {
    yield (
      <div class="app">
        {/* Help button in upper left corner */}
        <button
          onclick={helpCardVisible ? hideHelpCard : showHelpCard}
          class="help-button"
          title="Help"
        >
          ?
        </button>
        <div class="help-overlay" hidden={!helpCardVisible}>
          <div class="help-card">
            <h2>Balls in the Air</h2>
            <p>
              A visual task management tool where tasks grow over time until you
              "bump" them. Think of it as a live todo list that keeps important
              recurring tasks visible.
            </p>
            <p>
              <a
                href="https://github.com/kristiandupont/balls-in-the-air"
                target="_blank"
              >
                View source code
              </a>
            </p>
            <button
              onclick={hideHelpCard}
            >
              Got it
            </button>
            <button class="help-export" onclick={exportBalls}>
              Export JSON
            </button>
          </div>
        </div>
        {/* Title in background */}
        <div class="background-title">
          <h1>
            Balls in the Air
          </h1>
        </div>
        <TaskController />
      </div>
    );
  }
}

void renderer.render(
  <div>
    <Home />
  </div>,
  document.body,
);
