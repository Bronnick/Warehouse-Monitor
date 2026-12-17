const statusElement = document.getElementById('status');
const tableElement = document.getElementById('products-table');
const tableBody = document.getElementById('products-body');
const summaryElement = document.getElementById('summary');
const summaryCount = document.getElementById('summary-count');
const summaryReorder = document.getElementById('summary-reorder');
const summaryValue = document.getElementById('summary-value');

let products = [];

function showLoading() {
  statusElement.hidden = false;
  statusElement.className = 'status';
  statusElement.textContent = 'Loading...';
}

function showError() {
  const message = document.createElement('p');
  message.textContent = 'Could not load products. Try again later.';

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

function createCell(text, className) {
  const cell = document.createElement('td');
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
    createCell(product.name),
    createCell(product.categoryName),
    createCell(product.supplierName),
    createCell(product.unitPrice.toFixed(2), 'number'),
    createCell(String(product.unitsInStock), 'number'),
    createCell(getStatusText(product))
  );
  return row;
}

function renderTable(productsToShow) {
  tableBody.replaceChildren(...productsToShow.map(createRow));
  tableElement.hidden = false;
}

function renderSummary(productsToShow) {
  const reorderCount = productsToShow.filter(product => product.needsReorder()).length;
  const totalStockValue = productsToShow.reduce((sum, product) => sum + product.stockValue, 0);

  summaryCount.textContent = String(productsToShow.length);
  summaryReorder.textContent = String(reorderCount);
  summaryValue.textContent = totalStockValue.toFixed(2);
  summaryElement.hidden = false;
}

async function init() {
  showLoading();
  try {
    products = await fetchProducts();
    hideStatus();
    renderSummary(products);
    renderTable(products);
  } catch (error) {
    console.error(error);
    showError();
  }
}

init();
