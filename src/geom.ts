const svgns = "http://www.w3.org/2000/svg";

type RenderedElement = [SVGElement, number, number, number, number];
// [element, minX, minY, width, height]

export abstract class Geometry {
  abstract show(): RenderedElement;
  abstract getBBox(): [number, number, number, number];
  abstract translate(dx: number, dy: number): void;
}


export class Rect extends Geometry {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;

  constructor(x: number, y: number, width: number, height: number, fill: string) {
    super();
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.fill = fill;
  }

  show(): RenderedElement {
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", this.x.toString());
    rect.setAttribute("y", this.y.toString());
    rect.setAttribute("width", this.width.toString());
    rect.setAttribute("height", this.height.toString());
    rect.setAttribute("fill", this.fill);
    rect.setAttribute("stroke", "grey");
    return [rect, this.x, this.y, this.width, this.height];
  }

  getBBox(): [number, number, number, number] {
    return [this.x, this.y, this.width, this.height];
  }

  translate(dx: number, dy: number): void {
    this.x += dx;
    this.y += dy;
  }
}

export class Group extends Geometry {
  children: Geometry[] = [];
  constructor(children: Geometry[] = []) {
    super();
    this.children = children;
  }

  show(): RenderedElement {
    const g = document.createElementNS(svgns, "g");
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const child of this.children) {
      const [element, cMinX, cMinY, cWidth, cHeight] = child.show();
      g.appendChild(element);
      if (cMinX < minX) minX = cMinX;
      if (cMinY < minY) minY = cMinY;
      if (cMinX + cWidth > maxX) maxX = cMinX + cWidth;
      if (cMinY + cHeight > maxY) maxY = cMinY + cHeight;
    }
    return [g, minX, minY, maxX - minX, maxY - minY];
  }

  getBBox(): [number, number, number, number] {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const child of this.children) {
      const [cMinX, cMinY, cMaxX, cMaxY] = child.getBBox();
      if (cMinX < minX) minX = cMinX;
      if (cMinY < minY) minY = cMinY;
      if (cMaxX > maxX) maxX = cMaxX;
      if (cMaxY > maxY) maxY = cMaxY;
    }
    return [minX, minY, maxX, maxY];
  }

  translate(dx: number, dy: number): void {
    for (const child of this.children) {
      child.translate(dx, dy);
    }
  }
}

export function show(container: HTMLElement, geometry: Geometry) {
  const svg = document.createElementNS(svgns, "svg");
  container.appendChild(svg);
  const [element, minX, minY, width, height] = geometry.show();
  const scaleRatio = Math.min(1, 600 / width, 400 / height);
  svg.setAttribute("width", (width * scaleRatio).toString());
  svg.setAttribute("height", (height * scaleRatio).toString());
  svg.setAttribute("viewBox", `${minX} ${minY} ${width} ${height}`);
  svg.appendChild(element);
}