/** @jsxImportSource react */
import { useState } from "react";
import { createRoot } from "react-dom/client";

function Quantity({ onRun }) {
  onRun();
  const [count, setCount] = useState(1);
  return <button onClick={() => setCount(count + 1)}>{count} {count === 1 ? "tin" : "tins"}, add one</button>;
}

export const mountReact = (element, onRun) => createRoot(element).render(<Quantity onRun={onRun} />);
