const statusElement = document.getElementById('status');
const tableElement = document.getElementById('products-table');
const tableBody = document.getElementById('products-body');
const emptyMessage = document.getElementById('empty-message');
const summaryElement = document.getElementById('summary');
const summaryCount = document.getElementById('summary-count');
const summaryReorder = document.getElementById('summary-reorder');
const summaryValue = document.getElementById('summary-value');
const controlsElement = document.getElementById('controls');
const categoryFilter = document.getElementById('category-filter');
const searchInput = document.getElementById('search-input');
const sortSelect = document.getElementById('sort-select');

const sortComparators = {
  'price-asc': (a, b) => a.unitPrice - b.unitPrice,
  'price-desc': (a, b) => b.unitPrice - a.unitPrice,
  'stock-asc': (a, b) => a.unitsInStock - b.unitsInStock,
  'stock-desc': (a, b) => b.unitsInStock - a.unitsInStock,
};

const FILTERS_STORAGE_KEY = 'warehouse-monitor-filters';

let products = [];

function showLoading() {
  const spinner = document.createElement('span');
  spinner.className = 'spinner';
  spinner.setAttribute('aria-hidden', 'true');

  const text = document.createElement('p');
  text.textContent = 'Loading...';

  statusElement.hidden = false;
  statusElement.className = 'status status-loading';
  statusElement.replaceChildren(spinner, text);
}

function showError() {
  const message = document.createElement('p');
  message.textContent = 'Could not load products. Check internet connection and try again later.';

  const retryButton = document.createElement('button');
  retryButton.type = 'button';
  retryButton.textContent = 'Retry';
  retryButton.addEventListener('click', init);

  statusElement.hidden = false;
  statusElement.className = 'status status-error';
  statusElement.replaceChildren(message, retryButton);
}

function hideStatus() {
  statusElement.hidden = true;
  statusElement.replaceChildren();
}

function createCell(label, text, className) {
  const cell = document.createElement('td');
  cell.dataset.label = label;
  cell.textContent = text;
  if (className) {
    cell.className = className;
  }
  return cell;
}

function getStatusText(product) {
  if (product.needsReorder()) {
    return 'Needs reorder';
  }
  if (product.discontinued) {
    return 'Discontinued';
  }
  return 'OK';
}

function createRow(product) {
  const row = document.createElement('tr');

  if (product.needsReorder()) {
    row.className = 'needs-reorder';
  }

  row.append(
    createCell('Name', product.name),
    createCell('Category', product.categoryName),
    createCell('Supplier', product.supplierName),
    createCell('Price', product.unitPrice.toFixed(2), 'number'),
    createCell('Stock', String(product.unitsInStock), 'number'),
    createCell('Status', getStatusText(product))
  );
  return row;
}

function renderTable(productsToShow) {
  const hasProducts = productsToShow.length > 0;

  tableBody.replaceChildren(...productsToShow.map(createRow));
  tableElement.hidden = !hasProducts;
  emptyMessage.hidden = hasProducts;
}

function renderSummary(productsToShow) {
  const reorderCount = productsToShow.filter(product => product.needsReorder()).length;
  const totalStockValue = productsToShow.reduce((sum, product) => sum + product.stockValue, 0);

  summaryCount.textContent = String(productsToShow.length);
  summaryReorder.textContent = String(reorderCount);
  summaryValue.textContent = totalStockValue.toFixed(2);
  summaryElement.hidden = false;
}

function createOption(value, text) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = text;
  return option;
}

function populateCategoryFilter(allProducts) {
  const categoryNames = [...new Set(allProducts.map(product => product.categoryName))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));

  categoryFilter.replaceChildren(
    createOption('', 'All categories'),
    ...categoryNames.map(name => createOption(name, name))
  );
  controlsElement.hidden = false;
}

function getVisibleProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(query);
    const matchesCategory = !selectedCategory || product.categoryName === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const comparator = sortComparators[sortSelect.value];
  if (comparator) {
    filteredProducts.sort(comparator);
  }
  return filteredProducts;
}

function render() {
  const visibleProducts = getVisibleProducts();
  renderSummary(visibleProducts);
  renderTable(visibleProducts);
}

function saveFilters() {
  const filters = {
    search: searchInput.value,
    category: categoryFilter.value,
    sort: sortSelect.value,
  };

  try {
    localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
  } catch (error) {
    console.error(error);
  }
}

function loadFilters() {
  try {
    return JSON.parse(localStorage.getItem(FILTERS_STORAGE_KEY)) ?? {};
  } catch (error) {
    console.error(error);
    return {};
  }
}

function hasOption(select, value) {
  return [...select.options].some(option => option.value === value);
}

function restoreFilters() {
  const filters = loadFilters();

  if (typeof filters.search === 'string') {
    searchInput.value = filters.search;
  }
  if (hasOption(categoryFilter, filters.category)) {
    categoryFilter.value = filters.category;
  }
  if (hasOption(sortSelect, filters.sort)) {
    sortSelect.value = filters.sort;
  }
}

function handleFiltersChange() {
  saveFilters();
  render();
}

async function init() {
  showLoading();
  try {
    products = await fetchProducts();
    hideStatus();
    populateCategoryFilter(products);
    restoreFilters();
    render();
  } catch (error) {
    console.error(error);
    showError();
  }
}

searchInput.addEventListener('input', handleFiltersChange);
categoryFilter.addEventListener('change', handleFiltersChange);
sortSelect.addEventListener('change', handleFiltersChange);

init();
