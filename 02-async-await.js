"use strict";
// Lesson: Async and Await
// Run with: node 02-async-await.js
//
// async and await are a second way to write promise code. Nothing new happens
// underneath. It reads top to bottom like ordinary code.

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchDish(name) {
  await wait(20);
  if (name === "sushi") throw new Error(`No ${name} on this menu`);
  return { name, price: 95 };
}

// ---------- 1. An async function always returns a promise ----------

async function getNumber() {
  return 42; // wrapped in a fulfilled promise automatically
}

async function main() {
  const result = getNumber();
  console.log(result instanceof Promise); // true
  console.log(await result); // 42

  // ---------- 2. The same job, both ways ----------

  // With .then:
  const viaThen = await fetchDish("bobotie").then((dish) => `${dish.name} R${dish.price}`);

  // With await. "await" pauses THIS function until the promise settles,
  // then hands back its value. The rest of the program keeps running.
  const dish = await fetchDish("bobotie");
  const viaAwait = `${dish.name} R${dish.price}`;
  console.log(viaThen === viaAwait, viaAwait); // true bobotie R95

  // ---------- 3. Errors: try and catch ----------
  // A rejected promise that is awaited throws, so ordinary try/catch works.

  try {
    await fetchDish("sushi");
    console.log("never runs");
  } catch (error) {
    console.log("caught:", error.message); // caught: No sushi on this menu
  }

  // An async function that throws returns a rejected promise,
  // so .catch on the call works too.
  const fallback = await fetchDish("sushi").catch(() => ({ name: "pap", price: 30 }));
  console.log(fallback.name); // pap

  // ---------- 4. One after another, or together ----------

  let started = Date.now();
  const first = await fetchDish("pap"); // waits 20ms
  const second = await fetchDish("wors"); // then another 20ms
  const oneByOne = Date.now() - started;

  started = Date.now();
  const both = await Promise.all([fetchDish("pap"), fetchDish("wors")]); // both started, then waited for
  const together = Date.now() - started;

  console.log(first.name, second.name, both.length); // pap wors 2
  console.log(oneByOne > together ? "together is faster" : "unexpected timing"); // together is faster

  // ---------- 5. The classic mistake: forgetting await ----------

  const forgotten = fetchDish("pap");
  console.log(forgotten.name); // undefined. It is a promise, not a dish
  console.log((await forgotten).name); // pap

  // ---------- 6. await in a loop runs in order ----------

  const names = [];
  for (const name of ["a", "b", "c"]) {
    names.push((await fetchDish(name)).name);
  }
  console.log(names.join("")); // abc
}

main();
