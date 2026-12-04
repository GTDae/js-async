# js-async

Lesson practice for the Asynchronous JavaScript and APIs section of [The Odin Project](https://www.theodinproject.com/paths/full-stack-javascript/courses/javascript).

| File | Lesson | Run it |
|------|--------|--------|
| `01-callbacks-and-promises.js` | Asynchronous Code | `node 01-callbacks-and-promises.js` |
| `02-async-await.js` | Async and Await | `node 02-async-await.js` |
| `api-practice/` | Working with APIs | [gtdae.github.io/js-async/api-practice](https://gtdae.github.io/js-async/api-practice/) |

## The API practice

The lesson's exercise: fetch an image from an API, add a button that fetches a new one without reloading, add a search box, and handle errors, including the fact that `fetch` does not reject on a 404.

The lesson uses GIPHY, which needs an account and a personal API key. This uses the free [Dog API](https://dog.ceo/dog-api/) instead, which needs neither, so no key sits in a public repository. Everything the exercise teaches is the same.

Commit C writes it with `.then()` chains, as that lesson does. Commit E rewrites the same function with `async` and `await`, as the next lesson does. The behaviour is identical and the same 11 checks pass against both.
