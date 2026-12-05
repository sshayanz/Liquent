import { afterEach, expect, test } from "vitest";

import { glassBetween } from "../src/internal/refraction";

afterEach(() => {
  document.body.innerHTML = "";
});

// A picture, a panel of glass on it and a control on the panel, as the
// first page's opening has them.
function scene(drawn: boolean) {
  document.body.innerHTML = `
    <section>
      <img data-liquent-backdrop="" />
      <div class="lq-glass" id="panel">
        ${drawn ? '<i class="lq-drawn"><canvas></canvas></i>' : ""}
        <div id="control"><span id="lens"></span></div>
      </div>
      <div id="bare"><span id="alone"></span></div>
    </section>`;
  const $ = (id: string) => document.getElementById(id)!;
  return { picture: document.querySelector("img")!, panel: $("panel"), lens: $("lens"), alone: $("alone") };
}

test("finds the glass a control sits on, between it and the picture", () => {
  const { picture, panel, lens } = scene(true);
  expect(glassBetween(lens, picture)).toEqual([panel]);
});

test("finds none for a control on the picture itself", () => {
  const { picture, alone } = scene(true);
  expect(glassBetween(alone, picture)).toEqual([]);
});

test("gives nothing when the glass between hasn't drawn its face", () => {
  const { picture, lens } = scene(false);
  expect(glassBetween(lens, picture)).toBeNull();
});
