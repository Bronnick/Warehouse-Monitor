const BASE_URL = 'https://services.odata.org/V4/Northwind/Northwind.svc/';

const PRODUCTS_QUERY =
  'Products' +
  '?$select=ProductID,ProductName,UnitPrice,UnitsInStock,ReorderLevel,Discontinued' +
  '&$expand=Category($select=CategoryName),Supplier($select=CompanyName)';

async function fetchProducts() {
  const items = [];
  let url = new URL(PRODUCTS_QUERY, BASE_URL).href;

  while (url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Request failed with status code ${response.status}`);
    }

    const data = await response.json();
    items.push(...data.value);

    const nextLink = data['@odata.nextLink'];
    url = nextLink ? new URL(nextLink, BASE_URL).href : null;
  }

  return items.map(item => new Product(item));
}
