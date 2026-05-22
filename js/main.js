// =====================
// tab
// =====================
const tabs =
  document.querySelectorAll(
    ".tabs__button"
  );

const contents =
  document.querySelectorAll(
    ".content"
  );

tabs.forEach(tab => {

  tab.addEventListener("click", () => {

    tabs.forEach(button => {

      button.classList.remove(
        "tabs__button--active"
      );
    });

    contents.forEach(content => {

      content.classList.remove(
        "content--active"
      );
    });

    tab.classList.add(
      "tabs__button--active"
    );

    document
      .getElementById(tab.dataset.tab)
      .classList.add(
        "content--active"
      );
  });
});

// =====================
// cookie
// =====================
function setCookie(name, value) {

  document.cookie =
    `${name}=${encodeURIComponent(JSON.stringify(value))}; path=/`;
}

function getCookie(name) {

  const cookies =
    document.cookie.split("; ");

  for (let cookie of cookies) {

    const [key, value] =
      cookie.split("=");

    if (key === name) {

      return JSON.parse(
        decodeURIComponent(value)
      );
    }
  }

  return [];
}

// =====================
// data
// =====================
let seenBirds =
  getCookie("birds") || [];

let records =
  getCookie("records") || [];

// =====================
// toast
// =====================
function showToast(message) {

  const toast =
    document.getElementById("toast");

  toast.textContent = message;

  toast.classList.add(
    "toast--show"
  );

  setTimeout(() => {

    toast.classList.remove(
      "toast--show"
    );

  }, 2000);
}

// =====================
// home
// =====================
function renderHome() {

  const birdList =
    document.getElementById("birdList");

  birdList.innerHTML = "";

  seenBirds.forEach(bird => {

    const li =
      document.createElement("li");

    li.classList.add(
      "bird-list__item"
    );

    li.innerHTML = `

      ${
        bird.image
          ? `
            <img
              src="${bird.image}"
              class="bird-list__image"
            >
          `
          : ""
      }

      <p class="bird-list__name">
        ${bird.name}
      </p>
    `;

    birdList.appendChild(li);
  });

  document.getElementById(
    "progress"
  ).textContent =
    `見た鳥：${seenBirds.length}種類`;
}

renderHome();

// =====================
// search
// =====================
document
  .getElementById("searchBtn")
  .addEventListener(
    "click",
    searchBird
  );

async function searchBird() {

  const keyword =
    document.getElementById(
      "searchInput"
    ).value;

  const url =
    `https://ja.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(keyword)}`;

  try {

    const response =
      await fetch(url);

    const data =
      await response.json();

    document.getElementById(
      "result"
    ).innerHTML = `

      <div class="search-card">

        <h3>
          ${data.title}
        </h3>

        <p>
          ${data.extract || "説明なし"}
        </p>

        ${
          data.thumbnail
            ? `
              <img
                src="${data.thumbnail.source}"
                class="search-card__image"
              >
            `
            : ""
        }

      </div>
    `;

  } catch {

    document.getElementById(
      "result"
    ).textContent =
      "見つかりません";
  }
}

// =====================
// record
// =====================
document
  .getElementById("saveBtn")
  .addEventListener(
    "click",
    saveRecord
  );

async function saveRecord() {

  const birdName =
    document.getElementById(
      "birdName"
    );

  const place =
    document.getElementById(
      "place"
    );

  const date =
    document.getElementById(
      "date"
    );

  const memo =
    document.getElementById(
      "memo"
    );

  // record data
  const record = {

    bird: birdName.value,

    place: place.value,

    date: date.value,

    memo: memo.value
  };

  // save record
  records.push(record);

  setCookie(
    "records",
    records
  );

  // duplicate check
  const exists =
    seenBirds.some(
      bird =>
        bird.name ===
        birdName.value
    );

  // add bird
  if (!exists) {

    try {

      const url =
        `https://ja.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(birdName.value)}`;

      const response =
        await fetch(url);

      const data =
        await response.json();

      const newBird = {

        name: birdName.value,

        image:
          data.thumbnail
            ? data.thumbnail.source
            : ""
      };

      seenBirds.push(newBird);

      setCookie(
        "birds",
        seenBirds
      );

    } catch {

      seenBirds.push({

        name: birdName.value,

        image: ""
      });

      setCookie(
        "birds",
        seenBirds
      );
    }
  }

  // render
  renderRecords();
  renderHome();

  // reset form
  birdName.value = "";
  place.value = "";
  date.value = "";
  memo.value = "";

  showToast(
    "観察記録を保存しました"
  );
}

// =====================
// records
// =====================
function renderRecords() {

  const recordList =
    document.getElementById(
      "recordList"
    );

  recordList.innerHTML = "";

  records.forEach(record => {

    const div =
      document.createElement("div");

    div.classList.add(
      "record-card"
    );

    div.innerHTML = `

      <h3
        class="record-card__title"
      >
        ${record.bird}
      </h3>

      <p
        class="record-card__meta"
      >
        📅 ${record.date}
      </p>

      <p
        class="record-card__meta"
      >
        📍 ${record.place}
      </p>

      <p>
        ${record.memo}
      </p>
    `;

    recordList.appendChild(div);
  });
}

renderRecords();