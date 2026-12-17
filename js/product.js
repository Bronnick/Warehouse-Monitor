class Product {
  constructor(data) {
    this.id = data.ProductID;
    this.name = data.ProductName ?? '';
    this.categoryName = data.Category?.CategoryName ?? '';
    this.supplierName = data.Supplier?.CompanyName ?? '';
    this.unitPrice = data.UnitPrice ?? 0;
    this.unitsInStock = data.UnitsInStock ?? 0;
    this.reorderLevel = data.ReorderLevel ?? 0;
    this.discontinued = data.Discontinued;
  }

  needsReorder() {
    return !this.discontinued && this.unitsInStock <= this.reorderLevel;
  }

  get stockValue() {
    return this.unitPrice * this.unitsInStock;
  }
}
