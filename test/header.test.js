const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "js", "header.js"), "utf8");

function bootHeader(dom = {}) {
  const assigned = [];
  const createElement = (tag) => {
    const element = {
      tagName: tag.toUpperCase(),
      children: [],
      className: "",
      id: "",
      hidden: false,
      type: "",
      title: "",
      value: "",
      listeners: {},
      setAttribute(name, value) {
        this[`attr:${name}`] = String(value);
      },
      getAttribute(name) {
        return this[`attr:${name}`];
      },
      addEventListener(name, listener) {
        this.listeners[name] = listener;
      },
      append(...nodes) {
        this.children.push(...nodes);
      },
      appendChild(node) {
        this.children.push(node);
      },
      prepend(node) {
        this.children.unshift(node);
      },
      insertBefore(node) {
        this.children.unshift(node);
      },
      before() {},
      focus() {},
    };
    element.classList = {
      add(...names) {
        const set = new Set(element.className.split(/\s+/).filter(Boolean));
        for (const name of names) set.add(name);
        element.className = [...set].join(" ");
      },
      remove(...names) {
        const set = new Set(element.className.split(/\s+/).filter(Boolean));
        for (const name of names) set.delete(name);
        element.className = [...set].join(" ");
      },
    };
    return element;
  };
  const body = createElement("body");
  const document = {
    readyState: "complete",
    body,
    createElement,
    querySelector: (selector) => dom[selector] || null,
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const window = { location: { assign: (url) => assigned.push(url) } };
  vm.runInNewContext(source, { window, document, URLSearchParams });
  return { assigned, body };
}

function findClass(node, name) {
  for (const child of node.children) {
    if (String(child.className).includes(name)) return child;
    const found = findClass(child, name);
    if (found) return found;
  }
  return null;
}

function pressButton(button) {
  button.listeners.click({ preventDefault() {} });
}

function keyEnter(input, value) {
  input.value = value;
  input.listeners.keydown({ key: "Enter", preventDefault() {} });
}

test("search button opens a field and Enter navigates to Google scoped to snowheads.com", () => {
  const { assigned, body } = bootHeader();
  const searchField = body.children.find((el) => el.className === "snowmobile-search");
  const searchInput = searchField.children[0];
  assert.ok(searchField.hidden, "search field starts hidden");

  searchInput.listeners.keydown({ key: "Escape" });

  const searchLink = findClass(body, "snowmobile-search-control");
  searchLink.listeners.click({ preventDefault() {} });
  assert.equal(searchField.hidden, false);

  keyEnter(searchInput, "  board tuning  ");
  assert.deepEqual(assigned, ["https://www.google.com/search?q=site%3Asnowheads.com+board+tuning"]);
});

test("submit button navigates like Enter and empty queries stay put", () => {
  const { assigned, body } = bootHeader();
  const searchField = body.children.find((el) => el.className === "snowmobile-search");
  const searchInput = searchField.children[0];
  const searchGo = findClass(body, "snowmobile-search-go");
  const searchClose = findClass(body, "snowmobile-search-close");

  pressButton(findClass(body, "snowmobile-search-control"));
  assert.equal(searchField.hidden, false);

  keyEnter(searchInput, "   ");
  assert.deepEqual(assigned, []);

  pressButton(searchGo);
  assert.deepEqual(assigned, []);

  searchInput.value = "avalanche";
  pressButton(searchGo);
  assert.deepEqual(assigned, ["https://www.google.com/search?q=site%3Asnowheads.com+avalanche"]);

  pressButton(searchClose);
  assert.equal(searchField.hidden, true);
  assert.equal(searchInput.value, "");
});
