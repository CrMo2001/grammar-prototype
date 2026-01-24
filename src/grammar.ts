import { Group, Rect, Geometry } from "./geom";

// export function rect(width: number, height: number, color: string): Geometry {
//   return new Rect(0, 0, width, height, color);
// }

// type Selector<T> = (d: any) => T;
type Shape = Record<string, any>;

interface IGetter {
  (d: any): any;
  shape(): Shape;
}

export function select(attr: string, defaultVal: any = null): IGetter {
  const getter = (d: any) => {
    if (d && d[attr] !== undefined) {
      return d[attr];
    }
    return defaultVal;
  };
  getter.shape = () => ({ [attr]: null });
  return getter;
}

export function constant(value: any): IGetter {
  const getter = (_: any) => value;
  getter.shape = () => ({});
  return getter;
}

function pass(): IGetter {
  const getter = (d: any) => d;
  getter.shape = () => ({ "": null });
  return getter;
}

function instantiateAttr(d: any, attr: any) {
  return typeof attr === "function" ? attr(d) : attr;
}

interface IParametricGeometry {
  (d?: any): Geometry;
  shape(): Shape;
}

type ParametricRectParams = {
  x: number | IGetter;
  y: number | IGetter;
  width: number | IGetter;
  height: number | IGetter;
  color: string | IGetter;
};

function updateShape(shape: Shape, attr: any) {
  if (typeof attr === "function" && attr.shape) {
    const attrShape = attr.shape();
    for (const key in attrShape) {
      shape[key] = attrShape[key];
    }
  }
}

class ParametricRect implements ParametricRectParams {
  x: number | IGetter;
  y: number | IGetter;
  width: number | IGetter;
  height: number | IGetter;
  color: string | IGetter;

  constructor(x: number | IGetter, y: number | IGetter, width: number | IGetter, height: number | IGetter, color: string | IGetter) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
  }

  call(d: any): Rect {
    return new Rect(
      instantiateAttr(d, this.x),
      instantiateAttr(d, this.y),
      instantiateAttr(d, this.width),
      instantiateAttr(d, this.height),
      instantiateAttr(d, this.color)
    );
  }

  shape() {
    const shape = {};
    updateShape(shape, this.x);
    updateShape(shape, this.y);
    updateShape(shape, this.width);
    updateShape(shape, this.height);
    updateShape(shape, this.color);
    return shape;
  }
}

export function parametricRect({
  x = select("x", 0),
  y = select("y", 0),
  width = select("width", 100),
  height = select("height", 100),
  color = select("color", "black"),
}: Partial<ParametricRectParams> = {}) {
  const pr = new ParametricRect(x, y, width, height, color);
  const result = function (d: any = null) {
    return pr.call(d);
  };
  result.shape = () => pr.shape();
  return result;
}

function mapValue(d: any, mapper: Record<string, IGetter>) {
  if (Object.keys(mapper).length === 0) {
    return d;
  }
  const result = Array.isArray(d) ? [...d] : { ...d };
  // warning! messing up the array structure
  for (const key in mapper) {
    result[key] = mapper[key](d);
  }
  return result;
}

class ParametricGroup {
  geometries: IParametricGeometry[];
  mapper: Record<string, IGetter> = {};
  postProcesses: Function[] = [];

  constructor(geometries: IParametricGeometry[] = [], mapper: Record<string, IGetter> = {}) {
    this.geometries = geometries;
    this.mapper = mapper;
  }

  call(d: any): Group {
    const mappedD = mapValue(d, this.mapper);
    const children: Geometry[] = this.geometries.map(g => g(mappedD));
    for (const pp of this.postProcesses) {
      pp(children);
    }
    return new Group(children);
  }

  shape() {
    const shape: Shape = {};
    for (const g of this.geometries) {
      const gShape = g.shape();
      for (const key in gShape) {
        shape[key] = gShape[key];
      }
    }
    for (const key in this.mapper) {
      if (key in shape) {
        delete shape[key];
      }
      const mapperGetter = this.mapper[key];
      const mapperShape = mapperGetter.shape();
      for (const attr in mapperShape) {
        shape[attr] = mapperShape[attr];
      }
    }
    return shape;
  }

  postProcess(processer: Function): ParametricGroup {
    this.postProcesses.push(processer);
    return this;
  }
}

export function combine(geometries: IParametricGeometry[], mapper: Record<string, IGetter> = {}) {
  const pg = new ParametricGroup(geometries, mapper);
  const result = function (d: any = null) {
    return pg.call(d);
  };
  result.shape = () => pg.shape();
  result.postProcess = (processer: Function) => {
    pg.postProcess(processer);
    return result;
  };
  return result;
}

class ParametricCollection {
  geometryTemplate: IParametricGeometry;
  list: IGetter;
  mapper: Record<string, IGetter>;
  postProcesses: Function[] = [];

  constructor(geometryTemplate: IParametricGeometry, mapper: Record<string, IGetter> = {}, list: IGetter) {
    this.geometryTemplate = geometryTemplate;
    this.mapper = mapper;
    this.list = list;
  }

  call(d: any): Group {
    const dataList = this.list(d);
    const mappedItem = { ...d, ...mapValue(d, this.mapper) };
    const children: Geometry[] = dataList.map((item: any) => {
      const newData = Array.isArray(item) ? [...item] : { ...item }
      for (const key in mappedItem) {
        if (key in newData) continue;
        newData[key] = mappedItem[key];
      }
      return this.geometryTemplate(newData);
    });
    for (const pp of this.postProcesses) {
      pp(children);
    }
    return new Group(children);
  }

  shape() {
    const templateShape = this.geometryTemplate.shape();
    const shape: Shape = {};
    for (const key in this.mapper) {
      if (key in templateShape) {
        delete templateShape[key];
      }
      const mapperGetter = this.mapper[key];
      const mapperShape = mapperGetter.shape();
      for (const attr in mapperShape) {
        shape[attr] = mapperShape[attr];
      }
    }
    const listShape = this.list.shape();
    for (const attr in listShape) {
      if (!attr) {
        shape["[]"] = templateShape;
      } else {
        shape[attr + "[]"] = templateShape;
      }
    }
    return shape;
  }

  postProcess(processer: Function): ParametricCollection {
    this.postProcesses.push(processer);
    return this;
  }
}

export function replicate(geometryTemplate: IParametricGeometry, mapper: Record<string, IGetter> = {}, list: IGetter = pass()) {
  const pc = new ParametricCollection(geometryTemplate, mapper, list);
  const result = function (d: any = null) {
    return pc.call(d);
  };
  result.shape = () => pc.shape();
  result.postProcess = (processer: Function) => {
    pc.postProcess(processer);
    return result;
  };
  return result;
}

// function map(elements: any[], func: (d: any) => Function): Function[];
// function map(elements: Function[], func: (func: Function) => Function): Function[];

// function map(elements: any[] | Function[], func: ((d: any) => Function) | ((d: Function) => Function)): Function[] {
//   if(elements.length === 0) {
//     return [];
//   }
//   if(elements instanceof Function) {
//     return (elements as Function[]).map(d => (func as (d: Function) => Function)(d));
//   }
//   return (elements as any[]).map(d => (func as (d: any) => Function)(d));
// }

export function map<T, R>(array: T[], func: (d: T) => R): R[] {
  return array.map(d => func(d));
}

export function zip<T, U, R>(array1: T[], array2: U[], func: (a: T, b: U) => R): R[] {
  const length = Math.min(array1.length, array2.length);
  const result: R[] = [];

  for (let i = 0; i < length; i++) {
    result.push(func(array1[i], array2[i]));
  }

  return result;
}

export function reduce<T, R>(array: T[], func: (acc: R, curr: T) => R, initialValue: R): R {
  let accumulator = initialValue;
  for (const item of array) {
    accumulator = func(accumulator, item);
  }
  return accumulator;
}

// export class ParametricGroup {
//   geometries: Function[];
//   postProcesses: Function[];

//   constructor(geometries: Function[] = [], postProcesses: Function[] = []) {
//     this.geometries = geometries;
//     this.postProcesses = postProcesses;
//   }

//   call(): Geometry {
//     const children: Geometry[] = this.geometries.map(g => g());
//     for (const pp of this.postProcesses) {
//       pp(children);
//     }
//     return new Group(children);
//   }

//   map(func: (d: Function) => Function): ParametricGroup {
//     const newGeometries = this.geometries.map(d => func(d));
//     this.geometries = newGeometries;
//     return this;
//   }

//   zip(other: any[], func: (a: Function, b: any) => Function): ParametricGroup {
//     const length = Math.min(this.geometries.length, other.length);
//     const newGeometries: Function[] = [];
//     for (let i = 0; i < length; i++) {
//       newGeometries.push(func(this.geometries[i], other[i]));
//     }
//     this.geometries = newGeometries;
//     return this;
//   }
// }

// export interface BundleResult {
//   (): Geometry;
//   postProcess(processer: Function): BundleResult;
//   map(func: (d: Function) => Function): BundleResult;
//   zip(other: any[], func: (a: Function, b: any) => Function): BundleResult;
// }

// export function bundle(objs: Function[]) {
//   const group = new ParametricGroup(objs);
//   const result: BundleResult = function () {
//     return group.call();
//   };
//   result.postProcess = function (processer: Function): BundleResult {
//     group.postProcesses.push(processer);
//     return result;
//   };
//   result.map = function (func: (d: Function) => Function): BundleResult {
//     group.map(func);
//     return result;
//   };
//   result.zip = function (other: any[], func: (a: Function, b: any) => Function): BundleResult {
//     group.zip(other, func);
//     return result;
//   };
//   return result;
// }
