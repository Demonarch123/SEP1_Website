

(async function () {
  const STORAGE_KEY = "setlog.collection";

  const rowsEl = document.getElementById("set-rows");
  const countEl = document.getElementById("count");
  const searchEl = document.getElementById("search");
  const statusEl = document.getElementById("status-filter");
  const sortEl = document.getElementById("sort");

  const dialog = document.getElementById("add-dialog");
  const form = document.getElementById("add-form");
  const errorEl = document.getElementById("form-error");

  let sets = [];

  /*  Gem  */
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sets));
    } catch (e) {
      console.warn("Could not save to localStorage", e);
    }
  }

  async function init() {
    let stored = null;
    try {
      stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      stored = null;
    }

    if (Array.isArray(stored)) {
      sets = stored;
    } else {
      const data = await loadSetData();
      sets = data.collection;
      save();
    }
  }

  /*  Filtrering og sortering  */
  function getVisibleSets() {
    const query = searchEl.value.trim().toLowerCase().replace(/^#/, "");
    const status = statusEl.value;

    const result = sets.filter(function (set) {
      const matchesQuery =
        query === "" ||
        set.name.toLowerCase().includes(query) ||
        set.number.toLowerCase().includes(query);
      const matchesStatus = status === "all" || set.status === status;
      return matchesQuery && matchesStatus;
    });

    const sorters = {
      "name-asc": (a, b) => a.name.localeCompare(b.name),
      "name-desc": (a, b) => b.name.localeCompare(a.name),
      "number-asc": (a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }),
      "pieces-desc": (a, b) => b.pieces - a.pieces,
      "pieces-asc": (a, b) => a.pieces - b.pieces
    };

    return result.sort(sorters[sortEl.value]);
  }

  /*  Tegn tabellen  */
  function createRow(set) {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    const name = document.createElement("span");
    name.className = "set-name";
    name.textContent = set.name;
    const number = document.createElement("span");
    number.className = "set-number";
    number.textContent = "#" + set.number;
    nameTd.append(name, number);

    const piecesTd = document.createElement("td");
    piecesTd.textContent = formatPieces(set.pieces);

    const statusTd = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = set.status;
    statusTd.appendChild(badge);

    const actionTd = document.createElement("td");
    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn btn-danger";
    del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete " + set.name);
    del.addEventListener("click", function () {
      if (confirm("Remove “" + set.name + "” from your collection?")) {
        sets = sets.filter((s) => s.number !== set.number);
        save();
        render();
      }
    });
    actionTd.appendChild(del);

    tr.append(nameTd, piecesTd, statusTd, actionTd);
    return tr;
  }

  function render() {
    const visible = getVisibleSets();

    countEl.textContent = visible.length + (visible.length === 1 ? " set" : " sets");

    if (visible.length === 0) {
      const tr = document.createElement("tr");
      tr.className = "empty-row";
      const td = document.createElement("td");
      td.colSpan = 4;
      td.textContent = "No sets match your search.";
      tr.appendChild(td);
      rowsEl.replaceChildren(tr);
      return;
    }

    rowsEl.replaceChildren(...visible.map(createRow));
  }

  /*  Tilføj sæt */
  function openDialog() {
    form.reset();
    errorEl.textContent = "";
    dialog.showModal();
    document.getElementById("f-number").focus();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const number = document.getElementById("f-number").value.trim();
    const name = document.getElementById("f-name").value.trim();
    const theme = document.getElementById("f-theme").value.trim();
    const pieces = Number(document.getElementById("f-pieces").value);
    const status = document.getElementById("f-status").value;

    if (!/^\d{3,7}$/.test(number)) {
      errorEl.textContent = "Set number must be 3–7 digits.";
      return;
    }
    if (name === "") {
      errorEl.textContent = "Please enter a set name.";
      return;
    }
    if (!Number.isInteger(pieces) || pieces < 1) {
      errorEl.textContent = "Pieces must be a whole number of at least 1.";
      return;
    }
    if (sets.some((s) => s.number === number)) {
      errorEl.textContent = "A set with that number is already in your collection.";
      return;
    }

    sets.push({ number, name, theme, pieces, status });
    save();
    dialog.close();
    render();
  });

  document.getElementById("open-add").addEventListener("click", openDialog);
  document.getElementById("cancel-add").addEventListener("click", () => dialog.close());

  /* søgning*/
  searchEl.addEventListener("input", render);
  statusEl.addEventListener("change", render);
  sortEl.addEventListener("change", render);

  /* Start */
  try {
    await init();
    render();
  } catch (error) {
    console.error(error);
    countEl.textContent = "";
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    tr.appendChild(td);
    rowsEl.replaceChildren(tr);
    showLoadError(td);
  }
})();