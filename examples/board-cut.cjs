const fs = require("fs");
const vm = require("vm");
const path = require("path");

const createjs = { deprecate(fn) { return fn || function () {}; } };
const document = { createElement() { return { getContext() { return null; } }; } };
const ctx = { console, createjs, document };
vm.createContext(ctx);
const root = path.join(__dirname, "..");
vm.runInContext(fs.readFileSync(path.join(root, "src/easeljs/geom/Matrix2D.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "src/easeljs/display/Graphics.js"), "utf8"), ctx);

const G = ctx.createjs.Graphics;
const M = ctx.createjs.Matrix2D;
const g = new G();
g.moveTo(0, 0).bezierCurveTo(0, 40, 40, 40, 40, 0).lineTo(40, 15);
const g2 = new G();
g2.moveTo(10, 10).quadraticCurveTo(30, 50, 50, 10);
const m = new M(0, 1, -1, 0, 10, 5);

function locals(gfx) {
  const out = [];
  for (const c of gfx._activeInstructions) {
    if (c.cp1x !== undefined) out.push(c.cp1x, c.cp1y, c.cp2x, c.cp2y, c.x, c.y);
    else if (c.cpx !== undefined) out.push(c.cpx, c.cpy, c.x, c.y);
    else if (c.x !== undefined) out.push(c.x, c.y);
  }
  return out.join(" ");
}

function tape(obj, arg) {
  if (!obj || typeof obj.worldTape !== "function") return "missing";
  const pts = obj.worldTape(arg);
  if (!pts || !pts.length) return "missing";
  return pts.map((p) => `${p.x} ${p.y}`).join(" ");
}

const p = m.transformPoint(40, 0);
const p2 = m.transformPoint(50, 10);
console.log("local", locals(g));
console.log("point", p.x, p.y);
console.log("sheet", tape(g, m));
console.log("bench", tape(m, g));
console.log("local2", locals(g2));
console.log("point2", p2.x, p2.y);
console.log("sheet2", tape(g2, m));
console.log("bench2", tape(m, g2));
