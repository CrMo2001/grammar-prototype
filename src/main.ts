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


// grouped bar chart

const data : [number, [string, number][]][] = [
  [100, [["red", 100], ["green", 150], ["blue", 125], ["purple", 145]]],
  [100, [["red", 70], ["green", 130], ["blue", 125], ["purple", 145]]],
  [100, [["red", 20], ["green", 150], ["blue", 125], ["purple", 145]]],
  [100, [["red", 60], ["green", 150], ["blue", 125], ["purple", 145]]],
]

const r4 = (position: number, height: number, color: string) => rect(position, height, color)


const r5 = (a: number) => (color_y_map: [string, number][]) => {
  let bars = map(color_y_map, ([c, y]) => () => r4(a, y, c))
  return bundle(bars)
    .postProcess(stack("y", 0))
}

const r6 = (data: [number, [string, number][]][]) => () => {
  let grouped_bars = map(data, ([a, color_y_pairs]) => r5(a)(color_y_pairs))
  
  // Partition into pairs (every two groups)
  let pairs: Function[][] = [];
  for (let i = 0; i < grouped_bars.length; i += 2) {
    if (i + 1 < grouped_bars.length) {
      pairs.push([grouped_bars[i], grouped_bars[i + 1]]);
    } else {
      pairs.push([grouped_bars[i]]);
    }
  }
  
  // Stack each pair together with x=0
  let paired_bundles = map(pairs, pair => {
    return bundle(pair)
      .postProcess(stack("x", 0));
  });
  
  // Stack pairs together with x=20
  return bundle(paired_bundles)
    .postProcess(stack("x", 120));
}

show(container, r6(data)()());

// Rect("@x", 100, 200)