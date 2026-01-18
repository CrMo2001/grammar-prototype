import { show } from "./geom";
import { align, stack } from "./geomOp";
import { rect, map, zip, reduce, bundle } from "./grammar";

const r1 = (a: number, b: number) => rect(a, b, "blue")
const r2 = map([100, 150, 125, 145, 50], d => {
  return (a: number) => r1(a, d);
})
const r3 = bundle(r2)
  .postProcess(align("y", 0))
  .postProcess(stack("x", 10))
  .zip([100, 25, 75, 125, 15], (g: Function, w: number) => {
    return () => g(w);
  })
const container = document.getElementById("container")!;
show(container, r3());
