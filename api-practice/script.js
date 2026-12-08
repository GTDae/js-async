// Lesson: Working with APIs
//
// An API is a way for one program to ask another for data. On the web that
// usually means: request a URL, get JSON back. fetch() makes the request and
// returns a promise.
//
// The lesson uses GIPHY, which needs an account and a personal API key.
// This uses the Dog API instead, which needs neither. The skills are the same.

const photo = document.querySelector("#photo");
const status = document.querySelector("#status");
const searchForm = document.querySelector("#search");
const anotherButton = document.querySelector("#another");

let currentBreed = ""; // "" means any breed

// "ridgeback" -> breed/ridgeback. The API files "rhodesian ridgeback" under
// ridgeback/rhodesian, so two words are swapped round.
function buildUrl(breed) {
  const words = breed.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "https://dog.ceo/api/breeds/image/random";
  const path = words.reverse().map(encodeURIComponent).join("/");
  return `https://dog.ceo/api/breed/${path}/images/random`;
}

function showStatus(text, isError = false) {
  status.textContent = text;
  status.classList.toggle("error", isError);
}

// Written first with .then() chains (commit C). This is the same function
// with async and await: one try block reads top to bottom, and the 404 check
// is an ordinary if statement.
async function loadImage() {
  showStatus("Fetching...");
  anotherButton.disabled = true;

  try {
    const response = await fetch(buildUrl(currentBreed));

    // The trap: fetch only rejects when no answer came back at all.
    // A 404 IS an answer, so it does not jump to catch by itself.
    // response.ok is true for 200 to 299. Anything else we throw ourselves.
    if (response.status === 404) throw new Error(`No breed called "${currentBreed}" was found.`);
    if (!response.ok) throw new Error(`The Dog API answered with status ${response.status}.`);

    const data = await response.json(); // reading the body is also asynchronous

    photo.src = data.message; // this API puts the image URL in "message"
    photo.alt = currentBreed ? `A ${currentBreed}` : "A dog";
    photo.hidden = false;
    showStatus(currentBreed ? `Showing: ${currentBreed}` : "Showing: any breed");
  } catch (error) {
    // Reached by our own thrown errors and by real network failures.
    const offline = error instanceof TypeError; // what fetch rejects with when the request never completed
    showStatus(offline ? "Could not reach the Dog API. Check your connection." : error.message, true);
    // Take the last picture down. Left up under an error it reads as the
    // answer to a search that in fact found nothing.
    photo.hidden = true;
  } finally {
    anotherButton.disabled = false;
  }
}

// A new image without reloading the page.
anotherButton.addEventListener("click", loadImage);

// Search for a specific breed.
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  currentBreed = new FormData(searchForm).get("breed").trim();
  loadImage();
});

loadImage();
