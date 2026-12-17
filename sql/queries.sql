-- Назви й ціни товарів, які є в продажу і коштують більше ніж 20, від найдорожчого.
SELECT ProductName, UnitPrice
FROM Products
WHERE Discontinued = 0
  AND UnitPrice > 20
ORDER BY UnitPrice DESC;

-- Назва товару і назва категорії для всіх товарів категорії Seafood.
SELECT p.ProductName, c.CategoryName
FROM Products p
INNER JOIN Categories c ON c.CategoryID = p.CategoryID
WHERE c.CategoryName = 'Seafood'
ORDER BY p.ProductName;

-- Назва товару, назва категорії, назва і країна постачальника для товарів, що потребують
-- дозамовлення .
SELECT p.ProductName, c.CategoryName, s.CompanyName, s.Country
FROM Products p
LEFT JOIN Categories c ON c.CategoryID = p.CategoryID
LEFT JOIN Suppliers s ON s.SupplierID = p.SupplierID
WHERE p.Discontinued = 0
  AND p.UnitsInStock <= p.ReorderLevel
ORDER BY p.ProductName;
