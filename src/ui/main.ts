import { CORE_VERSION } from './index.ts';

const app = document.querySelector<HTMLDivElement>('#app');
if (app) {
  app.innerHTML = `<h1>GearMaze</h1><p>core v${CORE_VERSION}</p>`;
}
