const filmForm = document.querySelector(".film-form");
const filterForm = document.querySelector(".filter-form");
const filmTableBody = document.querySelector(".film-tbody");
const deleteAllButton = document.querySelector(".delete-all");
const resetFiltersButton = document.querySelector(".reset-filters");

const email = "ovikdevil@gmail.com";
const url = "https://sb-film.skillbox.cc/films";

const dict = {
  required: (val) => val.trim().length > 0,
  year: (val) => +val > 0 && +val % 1 === 0,
};

const validators = [
  {
    field: "title",
    checkers: ["required"],
    error: "Введите название фильма",
  },
  {
    field: "genre",
    checkers: ["required"],
    error: "Введите жанр фильма",
  },
  {
    field: "releaseYear",
    checkers: ["required", "year"],
    error: "Введите корректный год выхода фильма",
  },
];

function clearErrors() {
  filmForm.querySelectorAll(".field-error").forEach((el) => {
    el.textContent = "";
  });
}

async function renderTable(filters = {}) {
  const params = new URLSearchParams(filters);

  const filmsResponse = await fetch(`${url}?${params}`, {
    headers: { email },
  });

  const films = await filmsResponse.json();

  filmTableBody.innerHTML = "";

  films.forEach((film) => {
    const row = document.createElement("tr");

    const info = {
      title: film.title,
      genre: film.genre,
      releaseYear: film.releaseYear,
      isWatched: film.isWatched ? "Да" : "Нет",
    };

    Object.values(info).forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Удалить";
    deleteButton.classList.add("delete-film");
    deleteButton.dataset.id = film.id;

    actionCell.append(deleteButton);
    row.append(actionCell);

    filmTableBody.append(row);
  });
}

async function addFilm(film) {
  await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      email,
    },
    body: JSON.stringify(film),
  });

  filmForm.reset();
  clearErrors();
  renderTable();
}

filmForm.addEventListener("submit", (e) => {
  e.preventDefault();
  clearErrors();

  const formData = new FormData(e.target);
  const objData = Object.fromEntries(formData.entries());
  let hasError = false;

  for (const rule of validators) {
    const value = objData[rule.field] ?? "";
    const isValid = rule.checkers.every((checkerName) =>
      dict[checkerName](value)
    );

    if (!isValid) {
      const errorEl = filmForm.querySelector(`[data-error="${rule.field}"]`);
      if (errorEl) errorEl.textContent = rule.error;
      hasError = true;
    }
  }

  if (hasError) return;

  const film = {
    ...objData,
    title: objData.title.trim(),
    genre: objData.genre.trim(),
    releaseYear: objData.releaseYear.trim(),
    isWatched: formData.has("isWatched"),
  };

  addFilm(film);
});

filterForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);
  const filters = Object.fromEntries(
    formData
      .entries()
      .map(([key, value]) => [key, value.trim()])
      .filter(([, value]) => value !== "")
  );

  renderTable(filters);
});

filmTableBody.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("delete-film")) return;

  const id = e.target.dataset.id;

  await fetch(`${url}/${id}`, {
    method: "DELETE",
    headers: { email },
  });

  renderTable();
});

deleteAllButton.addEventListener("click", async () => {
  await fetch(url, {
    method: "DELETE",
    headers: { email },
  });

  renderTable();
});

resetFiltersButton.addEventListener("click", () => {
  filterForm.reset();
  renderTable();
});

renderTable();
