import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

// Run the production deck against a minimal DOM. Simulated keys and focus
// exercise the keyboard controls without depending on its internal animation maths.
import vm from 'node:vm';

function deckAt(width) {
  class Element {
    constructor() {
      this.children = [];
      this.dataset = {};
      this.attributes = {};
      this.style = {setProperty(key, value) { this[key] = value; }};
      this.classList = {add() {}, remove() {}, toggle() {}};
      this.parts = new Map();
      this.handlers = {};
      this.offsetWidth = Math.min(420, width * .74);
    }
    querySelector(key) {
      if (!this.parts.has(key)) this.parts.set(key, new Element());
      return this.parts.get(key);
    }
    addEventListener(name, callback) { this.handlers[name] = callback; }
    removeEventListener(name) { delete this.handlers[name]; }
    appendChild(child) { this.children.push(child); }
    after(sibling) { this.nextElementSibling = sibling; }
    setAttribute(key, value) { this.attributes[key] = value; }
    focus() { document.activeElement = this; }
    blur() { if (document.activeElement === this) document.activeElement = null; }
    dispatchEvent() {}
    closest() { return null; }
    getClientRects() { return [1]; }
    getBoundingClientRect() { return {top:120,left:0,width,height:300}; }
    remove() {}
    fire(type, props = {}) {
      const event = { target: this, isPrimary:true, pointerId:1, pointerType:'touch', clientY:20,
        preventDefault() { this.defaultPrevented = true; }, ...props };
      this.handlers[type](event);
      return event;
    }
  }
  const root = new Element(), document = new Element(), positions = [];
  document.getElementById = () => true; document.documentElement = {clientWidth:width, clientHeight:800};
  document.createElement = () => new Element();
  root.clientWidth = width;
  const context = {
    document, window:{}, location:{pathname:'/'}, innerWidth:width, innerHeight:800, performance,
    matchMedia:() => ({matches:true}), addEventListener() {}, removeEventListener() {},
    setTimeout, clearTimeout, requestAnimationFrame:() => 1, cancelAnimationFrame() {}, CustomEvent
  };
  vm.runInNewContext(read('dimau-deck.js'), context);
  const items = ['Listen','Studio','Practice'].map(title => ({title, src:'/test.jpg', href:'#'+title}));
  const deck = context.window.DimauDeck.mount(root, items, {onChange:i=>positions.push(i)});
  return {root, deck, document, cards:root.children[0].children, dots:root.nextElementSibling.children};
}

for (const width of [390, 1440]) test('photo links keep keyboard focus at ' + width, () => {
  const {root, deck, document, cards, dots} = deckAt(width);
  assert.equal(cards.length, 3);
  cards[0].focus();
  for (const [key, next] of [['ArrowRight',1],['ArrowRight',2],['ArrowRight',0],['ArrowLeft',2]]) {
    root.fire('keydown', {key, target: document.activeElement});
    assert.equal(document.activeElement === cards[next], true, 'focus moves to photo ' + next);
    assert.equal(dots[next].attributes['aria-current'], 'true');
  }
  root.fire('keydown', {key:'ArrowRight', shiftKey:true, target:cards[2]});
  assert.equal(document.activeElement === cards[2], true);
  root.focus();
  root.fire('keydown', {key:'ArrowRight', target:root});
  assert.equal(document.activeElement === root, true, 'the container keeps its own focus');
  deck.destroy();
});