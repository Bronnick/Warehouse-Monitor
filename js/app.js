const statusElement = document.getElementById('status');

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

async function init() {
  showLoading();
  try {
    products = await fetchProducts();
    hideStatus();
  } catch (error) {
    console.error(error);
    showError();
  }
}

init();
