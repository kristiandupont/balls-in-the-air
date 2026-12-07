import type { Context } from "@b9g/crank";
import { BallArena } from "balls-in-the-air";
import { DEFAULT_FREQUENCY_DAYS, type Ball } from "balls-in-the-air/model";
import { loadBalls, saveBalls } from "./storage";
import { TaskPropertiesPanel } from "./TaskPropertiesPanel";

// Holds the app's balls and selection, stores changes in localStorage, and
// renders the arena, the properties panel and the add button
export function* TaskController(this: Context) {
  let selectedBallId: string | null = null;
  let balls: Ball[] = loadBalls();
  let isNewlyCreated = false;

  const getSelectedBall = (): Ball | null =>
    balls.find((b) => b.id === selectedBallId) ?? null;

  // Replaces the stored balls and re-renders
  const setBalls = (next: Ball[]) =>
    this.refresh(() => {
      balls = next;
      saveBalls(balls);
    });

  // Clicking the selected ball again deselects it
  const handleBallClick = (ball: Ball) =>
    this.refresh(() => {
      selectedBallId = selectedBallId === ball.id ? null : ball.id;
      isNewlyCreated = false;
    });

  const handleBackgroundClick = () =>
    this.refresh(() => {
      selectedBallId = null;
      isNewlyCreated = false;
    });

  const handleBump = () => {
    if (!selectedBallId) return;
    setBalls(
      balls.map((b) =>
        b.id === selectedBallId ? { ...b, lastBumped: Date.now() } : b,
      ),
    );
  };

  const handleUpdate = (updates: Partial<Ball>) => {
    if (!selectedBallId) return;
    setBalls(
      balls.map((b) => (b.id === selectedBallId ? { ...b, ...updates } : b)),
    );
  };

  const handleDelete = () => {
    if (!selectedBallId) return;
    const id = selectedBallId;
    selectedBallId = null;
    setBalls(balls.filter((b) => b.id !== id));
  };

  const handleAdd = () => {
    const newBall: Ball = {
      id: Date.now().toString(),
      name: "New Task",
      lastBumped: Date.now(),
      frequencyDays: DEFAULT_FREQUENCY_DAYS,
    };
    selectedBallId = newBall.id;
    isNewlyCreated = true;
    setBalls([...balls, newBall]);
  };

  for ({} of this) {
    const selectedBall = getSelectedBall();

    yield (
      <>
        {/* The arena uses the page's font; the balls have always been drawn
            in the browser's generic sans-serif */}
        <div style="width: 100%; height: 100%; position: relative; z-index: 10; font: 14px sans-serif;">
          <BallArena
            balls={balls}
            selectedId={selectedBallId}
            onBallClick={handleBallClick}
            onBackgroundClick={handleBackgroundClick}
          />
        </div>

        {selectedBall && (
          <TaskPropertiesPanel
            selectedBall={selectedBall}
            isNewlyCreated={isNewlyCreated}
            onBump={handleBump}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}

        <button class="add-button" onclick={handleAdd} title="Add New Task">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
      </>
    );
  }
}
