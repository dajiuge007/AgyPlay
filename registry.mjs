// Pair each game factory with its model in lobby order.
import { registerSnake, snake } from './snake.mjs';
import { registerCascade, cascade } from './cascade.mjs';
import { registerMerge, mergeGrid } from './merge.mjs';
import { registerMines, minefield } from './mines.mjs';

// Factories and models travel together into the isolated renderer.
export const registry = [
  [registerSnake, snake],
  [registerCascade, cascade],
  [registerMerge, mergeGrid],
  [registerMines, minefield]
];

export const gameDefaults = Object.fromEntries(registry.filter(([register]) => register !== registerSnake).map(([register, model]) => {
  const game = register(model);
  return [game.id, { best: 0, theme: 'pixel', ...game.defaults }];
}));
