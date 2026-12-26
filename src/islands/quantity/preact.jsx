/** @jsxImportSource preact */
import { render } from "preact";
import { useState } from "preact/hooks";

function Quantity({ onRun }) {
  onRun();
  const [count, setCount] = useState(1);
  return <button onClick={() => setCount(count + 1)}>{count} {count === 1 ? "tin" : "tins"}, add one</button>;
}

export const mountPreact = (element, onRun) => render(<Quantity onRun={onRun} />, element);
