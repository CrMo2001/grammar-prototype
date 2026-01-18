import { Group, Rect, Geometry } from "./geom";

export function rect(width: number, height: number, color: string): Geometry {
  return new Rect(0, 0, width, height, color);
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

export class ParametricGroup {
  geometries: Function[];
  postProcesses: Function[];

  constructor(geometries: Function[] = [], postProcesses: Function[] = []) {
    this.geometries = geometries;
    this.postProcesses = postProcesses;
  }

  call(): Geometry {
    const children: Geometry[] = this.geometries.map(g => g());
    for (const pp of this.postProcesses) {
      pp(children);
    }
    return new Group(children);
  }

  map(func: (d: Function) => Function): ParametricGroup {
    const newGeometries = this.geometries.map(d => func(d));
    this.geometries = newGeometries;
    return this;
  }

  zip(other: any[], func: (a: Function, b: any) => Function): ParametricGroup {
    const length = Math.min(this.geometries.length, other.length);
    const newGeometries: Function[] = [];
    for (let i = 0; i < length; i++) {
      newGeometries.push(func(this.geometries[i], other[i]));
    }
    this.geometries = newGeometries;
    return this;
  }
}

export interface BundleResult {
  (): Geometry;
  postProcess(processer: Function): BundleResult;
  map(func: (d: Function) => Function): BundleResult;
  zip(other: any[], func: (a: Function, b: any) => Function): BundleResult;
}

export function bundle(objs: Function[]) {
  const group = new ParametricGroup(objs);
  const result: BundleResult = function () {
    return group.call();
  };
  result.postProcess = function (processer: Function): BundleResult {
    group.postProcesses.push(processer);
    return result;
  };
  result.map = function (func: (d: Function) => Function): BundleResult {
    group.map(func);
    return result;
  };
  result.zip = function (other: any[], func: (a: Function, b: any) => Function): BundleResult {
    group.zip(other, func);
    return result;
  };
  return result;
}
