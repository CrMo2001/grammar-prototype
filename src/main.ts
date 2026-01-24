import { Group, Rect, show } from "./geom";
import { align, stack } from "./geomOp";
import { parametricRect, combine, replicate, select } from "./grammar";
const container = document.getElementById("container")!;

// grouped bar chart

const data: [number, [string, number][]][] = [
  [100, [["red", 100], ["green", 150], ["blue", 125], ["purple", 145]]],
  [100, [["red", 70], ["green", 130], ["blue", 125], ["purple", 145]]],
  [100, [["red", 20], ["green", 150], ["blue", 125], ["purple", 145]]],
  [100, [["red", 60], ["green", 150], ["blue", 125], ["purple", 145]]],
]


// let Selector = (attr: string) => {
//   return (d: any) => d[attr];
// }

// d ={x: 10, y: 20, width: 30, height: 40, color: 'red'}
// l = {x: [10, 20, 30, 40, 50, 60], y: [40, 50, 60, 40, 50, 60], height: 30, color: ['red', 'blue', 'green']}
// r = {x: [20, [10, 20, 30, 40, 50, 60]], y: [20, [40, 50, 60, 40, 50, 60]], color: [undefined, ['red', 'blue', 'green']]}

// .get_data_schema()
// .get_data_schema().optimize(strategy="crossproduct" | "split")

// class Parametric {
//   private object: any;
//   private mapping: { [attr: string]: any };
//   private attributes = ['x', 'y', 'width', 'height', 'color'];

//   constructor(object: any, mapping: { [attr: string]: any }) {
//     this.object = object;
//     this.mapping = mapping;
//   }

//   call(d: any) {
//     let binding: { [attr: string]: any } = {};
//     for (let attr of this.attributes) {
//       if (this.mapping[attr]) {
//         binding[attr] = typeof this.mapping[attr] === 'function' ? this.mapping[attr](d) : this.mapping[attr];
//       } else {
//         binding[attr] = this.mapping[attr];
//       }
//     }
//     console.log(binding);
//     return new this.object(...Object.values(binding));
//   }
// }

// class ParametricGroup {
//   private object: Symbolic;
//   private router: { [attr: string]: any };

//   constructor(object: Symbolic, router: { [attr: string]: any }) {
//     this.object = object;
//     this.router = router;
//   }

//   call(d_list: any[]) {
//     let instances: any[] = [];
//     for (let i = 0; i < d_list.length; i++) {

//       instances.push(this.object.call(
//         d_list[i][this.router[attr]]
//       ));
//     }
//     return new Group(instances);
//   }
// }

// let r = new Symbolic(Rect, {width: 10, x: Selector('x'), y: Selector('y'), height: Selector('h'), color: Selector('c')})
// let rg = new SymbolicGroup(r, {c: Selector('country'), y: Selector('value')});
// console.log(rg)
// show(container, rg.call([{x: 0, y: 0, h: 20, c: 'red'}, {x: 10, y: 10, h: 20, c: 'blue'}]));


// const r4 = (position: number, height: number, color: string) => rect(position, height, color)

// r4 = Construct(rect)
// r5 = replicate(r4, d_list, mapping={"c": "color", "y": "height"})

// const r5 = (a: number) => (color_y_map: [string, number][]) => {
//   let bars = map(color_y_map, ([c, y]) => () => r4(a, y, c))
//   return bundle(bars)
//     .postProcess(stack("y", 0))
// }

// const r6 = (data: [number, [string, number][]][]) => () => {
//   let grouped_bars = map(data, ([a, color_y_pairs]) => r5(a)(color_y_pairs))

//   // Partition into pairs (every two groups)
//   let pairs: Function[][] = [];
//   for (let i = 0; i < grouped_bars.length; i += 2) {
//     if (i + 1 < grouped_bars.length) {
//       pairs.push([grouped_bars[i], grouped_bars[i + 1]]);
//     } else {
//       pairs.push([grouped_bars[i]]);
//     }
//   }

//   // Stack each pair together with x=0
//   let paired_bundles = map(pairs, pair => {
//     return bundle(pair)
//       .postProcess(stack("x", 0));
//   });

//   // Stack pairs together with x=20
//   return bundle(paired_bundles)
//     .postProcess(stack("x", 120));
// }

// show(container, r6(data)()());


const pr = parametricRect({ width: 200, color: select("c"), height: select("h") });
const ps = replicate(pr, { c: select("category"), h: select("amount") })
  .postProcess(align("x", 0))
  .postProcess(stack("y", 5));
const chart = replicate(ps)
  .postProcess(align("y", 1))
  .postProcess(stack("x", 20));

const d = [
  [{ category: "red", amount: 100 }, { category: "green", amount: 150 }, { category: "blue", amount: 125 }, { category: "purple", amount: 145 }],
  [{ category: "red", amount: 70 }, { category: "green", amount: 130 }, { category: "blue", amount: 125 }, { category: "purple", amount: 145 }],
  [{ category: "red", amount: 20 }, { category: "green", amount: 150 }, { category: "blue", amount: 125 }, { category: "purple", amount: 145 }],
  [{ category: "red", amount: 60 }, { category: "green", amount: 150 }, { category: "blue", amount: 125 }, { category: "purple", amount: 145 }],
]
console.log("shape pr", pr.shape());
console.log("shape ps", ps.shape());
console.log("shape chart", chart.shape());
show(container, chart(d))