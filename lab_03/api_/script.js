const API_URL = "https://dummyjson.com/products";

const filterInput = document.getElementById("filterInput");
const sortSelect = document.getElementById("sortSelect");
const productsBody = document.getElementById("productsBody");

let originalProducts = [];

function renderTable() {
const phrase = filterInput.value.trim().toLowerCase();
const sortMode = sortSelect.value;

const visibleProducts = originalProducts.filter((product) =>
    product.title.toLowerCase().includes(phrase) ||
    product.description.toLowerCase().includes(phrase)
);

if (sortMode === "asc") {
    visibleProducts.sort((a, b) => a.title.localeCompare(b.title));
} else if (sortMode === "desc") {
    visibleProducts.sort((a, b) => b.title.localeCompare(a.title));
}

productsBody.innerHTML = "";

visibleProducts.forEach((product) => {
    const row = document.createElement("tr");

    const imgCell = document.createElement("td");
    const img = document.createElement("img");
    img.src = product.thumbnail;
    img.alt = product.title;
    imgCell.appendChild(img);

    const titleCell = document.createElement("td");
    titleCell.textContent = product.title;

    const descCell = document.createElement("td");
    descCell.textContent = product.description;

    row.appendChild(imgCell);
    row.appendChild(titleCell);
    row.appendChild(descCell);

    productsBody.appendChild(row);
});
}

async function loadProducts() {
try {
    const response = await fetch(API_URL);
    if (!response.ok) {
    throw new Error(`Błąd HTTP: ${response.status}`);
    }
    const data = await response.json();
    originalProducts = data.products.slice(0, 30);
    renderTable();
} catch (error) {
    productsBody.innerHTML = "";
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 3;
    cell.textContent = `Nie udało się pobrać danych: ${error.message}`;
    row.appendChild(cell);
    productsBody.appendChild(row);
}
}

filterInput.addEventListener("input", renderTable);
sortSelect.addEventListener("change", renderTable);

loadProducts();
