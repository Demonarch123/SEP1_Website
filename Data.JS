//* Fælles hjælpefunktioner til at hente data fra data/sets.json*//

async function loadSetData() {
  const response = await fetch("data/sets.json");
  if (!response.ok) {
    throw new Error("Could not load data/sets.json (status " + response.status + ")");
  }
  return response.json();
}

function formatPieces(count) {
  return Number(count).toLocaleString("en-US");
}

function showLoadError(container) {
  const notice = document.createElement("p");
  notice.className = "notice";
  notice.textContent =
    "Could not load data/sets.json. Open the site through a local web server " +
    "(for example the VS Code extension “Live Server”) instead of opening the file directly.";
  container.replaceChildren(notice);
}