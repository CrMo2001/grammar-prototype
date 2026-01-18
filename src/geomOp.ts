import type { Geometry } from "./geom";

export function align(direction: "x" | "y", anchor: number) {
  return function (children: Geometry[]) {
    for (const child of children) {
      const [x, y, width, height] = child.getBBox();
      if (direction === "x") {
        const oldX = x + width * anchor;
        child.translate(-oldX, 0);
      } else if (direction === "y") {
        const oldY = y + height * anchor;
        child.translate(0, -oldY);
      }
    }
  }
}

export function stack(direction: "x" | "y", gap: number = 0) {
  return function (children: Geometry[]) {
    let offset = 0;
    for (const child of children) {
      const [x, y, width, height] = child.getBBox();
      if (direction === "x") {
        child.translate(offset - x, 0);
        offset += width + gap;
      } else if (direction === "y") {
        child.translate(0, offset - y);
        offset += height + gap;
      }
    }
  }
} 