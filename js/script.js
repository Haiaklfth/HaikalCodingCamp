// ==========================================
// EXPENSE TRACKER - script.js
// ==========================================

// ==================
// DOM ELEMENTS
// ==================

const transactionForm = document.getElementById("transactionForm");
const itemNameInput   = document.getElementById("itemName");
const amountInput     = document.getElementById("amount");
const categorySelect  = document.getElementById("category");
const transactionList = document.getElementById("transactionList");
const totalBalance    = document.getElementById("totalBalance");
const sortOption      = document.getElementById("sortOption");
const themeToggle     = document.getElementById("themeToggle");
const customCategory  = document.getElementById("customCategory");
const addCategoryBtn  = document.getElementById("addCategoryBtn");

// ==================
// STATE
// ==================

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// ==================
// HELPERS
// ==================

function formatRupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number);
}

function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// ==================
// BALANCE
// ==================

function updateBalance() {
  const total = transactions.reduce((acc, item) => acc + item.amount, 0);
  totalBalance.textContent = formatRupiah(total);
}

// ==================
// RENDER LIST
// ==================

function renderTransactions(data = transactions) {
  transactionList.innerHTML = "";

  if (data.length === 0) {
    transactionList.innerHTML = `<p style="text-align:center;">No transactions yet</p>`;
    return;
  }

  data.forEach((transaction, index) => {
    const div = document.createElement("div");
    div.classList.add("transaction-item");
    div.innerHTML = `
      <div class="transaction-info">
        <h3>${transaction.name}</h3>
        <p>${formatRupiah(transaction.amount)} &bull; ${transaction.category}</p>
      </div>
      <button class="delete-btn" onclick="deleteTransaction(${index})">&#10060;</button>
    `;
    transactionList.appendChild(div);
  });
}

// ==================
// DELETE
// ==================

function deleteTransaction(index) {
  transactions.splice(index, 1);
  saveTransactions();
  renderTransactions();
  updateBalance();
  updateChart();
}

// ==================
// ADD TRANSACTION
// ==================

transactionForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const transaction = {
    name:     itemNameInput.value,
    amount:   Number(amountInput.value),
    category: categorySelect.value,
  };

  transactions.push(transaction);
  saveTransactions();
  renderTransactions();
  updateBalance();
  updateChart();
  transactionForm.reset();
});

// ==================
// SORT
// ==================

sortOption.addEventListener("change", function () {
  const sorted = [...transactions];

  if (sortOption.value === "highest") {
    sorted.sort((a, b) => b.amount - a.amount);
  } else if (sortOption.value === "lowest") {
    sorted.sort((a, b) => a.amount - b.amount);
  } else if (sortOption.value === "category") {
    sorted.sort((a, b) => a.category.localeCompare(b.category));
  }

  renderTransactions(sorted);
});

// ==================
// DARK MODE
// ==================

themeToggle.addEventListener("click", function () {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
});

// ==================
// CUSTOM CATEGORY
// ==================

addCategoryBtn.addEventListener("click", function () {
  const newCategory = customCategory.value.trim();
  if (newCategory === "") return;

  const option = document.createElement("option");
  option.value = newCategory;
  option.textContent = newCategory;
  categorySelect.appendChild(option);

  customCategory.value = "";
});

// ==================
// CHART SETUP
// ==================

const ctx = document.getElementById("expenseChart").getContext("2d");

let expenseChart = new Chart(ctx, {
  type: "pie",
  data: {
    labels: ["Food", "Transport", "Fun"],
    datasets: [
      {
        label: "Expenses",
        data: [0, 0, 0],
        borderWidth: 1,
      },
    ],
  },
  options: {
    responsive: true,
    plugins: {
      legend: {
        position: "bottom",
      },
    },
  },
});

// ==================
// UPDATE CHART
// ==================

function updateChart() {
  const categoryTotals = {};

  transactions.forEach((transaction) => {
    if (categoryTotals[transaction.category]) {
      categoryTotals[transaction.category] += transaction.amount;
    } else {
      categoryTotals[transaction.category] = transaction.amount;
    }
  });

  expenseChart.data.labels = Object.keys(categoryTotals);
  expenseChart.data.datasets[0].data = Object.values(categoryTotals);
  expenseChart.update();
}

// ==================
// INITIAL LOAD
// ==================

renderTransactions();
updateBalance();
updateChart();
