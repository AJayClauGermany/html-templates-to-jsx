import { createSignal } from "solid-js";
import { render } from "@solidjs/web";

function Quantity(props) {
  props.onRun();
  const [count, setCount] = createSignal(1);
  return <button onClick={() => setCount(count() + 1)}>{count()} {count() === 1 ? "tin" : "tins"}, add one</button>;
}

export const mountSolid = (element, onRun) => render(() => <Quantity onRun={onRun} />, element);
