"use strict";
// Lesson: Asynchronous Code
// Run with: node 01-callbacks-and-promises.js
//
// Some things take time: a network request, a timer, reading a file.
// JavaScript does not stop and wait for them. It starts the job, carries on
// with the next line, and comes back to the result later. That is "asynchronous".

const log = [];
const note = (text) => {
  log.push(text);
  console.log(text);
};

// A stand-in for something slow, like a server. It answers after a delay.
function fetchDishSlowly(name, callback) {
  setTimeout(() => {
    if (name === "sushi") callback(new Error(`No ${name} on this menu`));
    else callback(null, { name, price: 95 });
  }, 20);
}

// ---------- 1. Callbacks ----------
// A callback is a function handed to another function, to be called later
// when the work is done. An event listener is one. So is this.

function partOne(done) {
  note("1a. order placed");
  fetchDishSlowly("bobotie", (error, dish) => {
    note(`1c. callback ran: ${dish.name} R${dish.price}`);
    done();
  });
  note("1b. this line runs BEFORE the dish arrives"); // the proof that nothing waited
}

// The trouble: steps that depend on each other nest deeper and deeper,
// and every level needs its own error check. "Callback hell".
//
//   getUser(id, (error, user) => {
//     getOrders(user, (error, orders) => {
//       getDish(orders[0], (error, dish) => {
//         ...

// ---------- 2. Promises ----------
// A promise is an object that stands for a result that is not here yet.
// It is in one of three states: pending, then either fulfilled (with a value)
// or rejected (with an error). It settles once and never changes again.

function fetchDish(name) {
  return new Promise((resolve, reject) => {
    fetchDishSlowly(name, (error, dish) => {
      if (error) reject(error);
      else resolve(dish);
    });
  });
}

function partTwo() {
  const promise = fetchDish("malva pudding");
  note(`2a. straight away the promise is: ${promise instanceof Promise ? "a pending Promise" : "?"}`);

  return promise
    .then((dish) => {
      note(`2b. fulfilled: ${dish.name}`);
      return dish.price * 2; // whatever .then returns is passed to the next .then
    })
    .then((total) => {
      note(`2c. chained: two portions cost R${total}`);
      return fetchDish("sushi"); // returning a promise makes the chain wait for it
    })
    .then(() => {
      note("never runs: the promise above rejects");
    })
    .catch((error) => {
      note(`2d. one catch handles a failure anywhere above: ${error.message}`);
    })
    .finally(() => {
      note("2e. finally runs either way");
    });
}

// ---------- 3. Several at once ----------

function partThree() {
  const started = Date.now();
  // Three 20ms requests started together take about 20ms, not 60.
  return Promise.all([fetchDish("pap"), fetchDish("wors"), fetchDish("chakalaka")])
    .then((dishes) => {
      const elapsed = Date.now() - started;
      note(`3a. Promise.all: ${dishes.map((dish) => dish.name).join(", ")} (${elapsed < 50 ? "ran together" : "ran one by one"})`);
      return Promise.all([fetchDish("pap"), fetchDish("sushi")]);
    })
    .catch((error) => {
      note(`3b. Promise.all rejects if any one rejects: ${error.message}`);
      return Promise.allSettled([fetchDish("pap"), fetchDish("sushi")]);
    })
    .then((results) => {
      note(`3c. Promise.allSettled reports each one: ${results.map((result) => result.status).join(", ")}`);
    });
}

// ---------- 4. The event loop ----------
// JavaScript runs one thing at a time. Finished async work waits in a queue
// and only runs when the current code has completely finished.
// Promise callbacks (microtasks) go before timer callbacks (tasks).

function partFour() {
  return new Promise((resolve) => {
    const order = [];
    setTimeout(() => {
      order.push("timeout");
      note(`4.  order: ${order.join(" > ")}`);
      resolve();
    }, 0);
    Promise.resolve().then(() => order.push("promise"));
    order.push("sync");
  });
}

partOne(() => {
  partTwo()
    .then(partThree)
    .then(partFour)
    .then(() => {
      const expected = [
        "1a. order placed",
        "1b. this line runs BEFORE the dish arrives",
        "1c. callback ran: bobotie R95",
        "2a. straight away the promise is: a pending Promise",
        "2b. fulfilled: malva pudding",
        "2c. chained: two portions cost R190",
        "2d. one catch handles a failure anywhere above: No sushi on this menu",
        "2e. finally runs either way",
        "3a. Promise.all: pap, wors, chakalaka (ran together)",
        "3b. Promise.all rejects if any one rejects: No sushi on this menu",
        "3c. Promise.allSettled reports each one: fulfilled, rejected",
        "4.  order: sync > promise > timeout",
      ];
      const same = JSON.stringify(log) === JSON.stringify(expected);
      console.log(same ? "\nAll 12 lines came out in the expected order." : "\nORDER DIFFERS FROM EXPECTED");
      if (!same) process.exitCode = 1;
    });
});
