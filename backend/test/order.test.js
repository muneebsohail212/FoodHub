const test = require("node:test");
const assert = require("node:assert");
const { deliveryFee, validateOrder } = require("../src/order");

test("delivery fee is charged below Rs. 1500", () => assert.strictEqual(deliveryFee(1499), 100));
test("delivery is free from Rs. 1500", () => assert.strictEqual(deliveryFee(1500), 0));

const good = { customer: "Ali", phone: "03001234567", address: "12 Garden Town", items: [{ id: 1, qty: 1 }] };
test("valid order passes", () => assert.strictEqual(validateOrder(good), null));
test("missing name rejected", () => assert.match(validateOrder({ ...good, customer: " " }), /name/));
test("short phone rejected", () => assert.match(validateOrder({ ...good, phone: "123" }), /phone/));
test("short address rejected", () => assert.match(validateOrder({ ...good, address: "x" }), /address/));
test("empty cart rejected", () => assert.match(validateOrder({ ...good, items: [] }), /empty/));
