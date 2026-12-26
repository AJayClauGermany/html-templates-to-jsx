/** @jsxImportSource preact */
import { render } from "preact";
import { mountPreact } from "./quantity/preact.jsx";
import { mountReact } from "./quantity/react.jsx";
import { mountSolid } from "./quantity/solid.solid.jsx";

const COLUMNS = [
  ["React", mountReact, "Every click calls the function again. React compares the new elements with the last ones and changes the text that differs."],
  ["Preact", mountPreact, "The same model as React, in a much smaller library."],
  ["Solid", mountSolid, "The function ran once. Each click goes straight to the text that shows the count."],
];

/** Each button belongs to the real library named above it. */
function Column({ name, mount, note }) {
  let started = false;
  let count;
  const start = (element) => {
    if (!element || started) return;
    started = true;
    let runs = 0;
    mount(element, () => {
      runs++;
      count.textContent = runs;
    });
  };
  return (
    <div>
      <h4>{name}</h4>
      <p class="count" ref={(element) => (count = element ?? count)}>0</p>
      <p style="margin-top:0">times the function has run</p>
      <p class="rendered" style="padding:0" ref={start} />
      <p>{note}</p>
    </div>
  );
}

const host = document.querySelector('[data-island="rerender"]');
host.replaceChildren();
render(<div class="runs">{COLUMNS.map(([name, mount, note]) => <Column key={name} name={name} mount={mount} note={note} />)}</div>, host);
