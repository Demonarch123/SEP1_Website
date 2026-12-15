// Byger eksempel-kortene //

(async function () {
  const grid = document.getElementById("examples-grid");

  function createCard(set) {
    const card = document.createElement("article");
    card.className = "card set-card";

    const photo = document.createElement("div");
    if (set.image) {
      photo.className = "photo";
      const img = document.createElement("img");
      img.src = set.image;
      img.alt = set.name;
      photo.appendChild(img);
    } else {
      photo.className = "photo photo-placeholder";
      photo.textContent = "Set photo";
    }

    const number = document.createElement("span");
    number.className = "eyebrow";
    number.textContent = "Set " + set.number;

    const title = document.createElement("h3");
    title.textContent = set.name;

    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = formatPieces(set.pieces) + " pieces";

    card.append(photo, number, title, meta);
    return card;
  }

  try {
    const data = await loadSetData();
    grid.replaceChildren(...data.examples.map(createCard));
  } catch (error) {
    console.error(error);
    showLoadError(grid);
  }
})();