-- =============================================
-- T-Shirt Shop — T-SQL Schema
-- SQL Server 2025 Express
-- Run: sqlcmd -S localhost -U sa -P 'YourPassword' -i database/schema.sql
-- =============================================

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'tshirt_shop')
  CREATE DATABASE tshirt_shop;
GO
USE tshirt_shop;
GO

IF OBJECT_ID('order_items','U')      IS NOT NULL DROP TABLE order_items;
IF OBJECT_ID('cart_items','U')       IS NOT NULL DROP TABLE cart_items;
IF OBJECT_ID('orders','U')           IS NOT NULL DROP TABLE orders;
IF OBJECT_ID('product_variants','U') IS NOT NULL DROP TABLE product_variants;
IF OBJECT_ID('products','U')         IS NOT NULL DROP TABLE products;
IF OBJECT_ID('users','U')            IS NOT NULL DROP TABLE users;
GO

CREATE TABLE users (
  id         INT IDENTITY(1,1) PRIMARY KEY,
  name       NVARCHAR(100) NOT NULL,
  email      NVARCHAR(100) NOT NULL UNIQUE,
  password   NVARCHAR(255) NOT NULL,
  role       NVARCHAR(20)  NOT NULL DEFAULT 'customer',
  created_at DATETIME      DEFAULT GETDATE()
);
GO

CREATE TABLE products (
  id          INT IDENTITY(1,1) PRIMARY KEY,
  name        NVARCHAR(200) NOT NULL,
  description NVARCHAR(MAX),
  price       DECIMAL(10,2) NOT NULL,
  image_url   NVARCHAR(500),
  created_at  DATETIME DEFAULT GETDATE()
);
GO

CREATE TABLE product_variants (
  id         INT IDENTITY(1,1) PRIMARY KEY,
  product_id INT NOT NULL,
  size       NVARCHAR(10) NOT NULL,
  color      NVARCHAR(50) NOT NULL,
  stock      INT DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
GO

CREATE TABLE cart_items (
  id         INT IDENTITY(1,1) PRIMARY KEY,
  user_id    INT NOT NULL,
  product_id INT NOT NULL,
  variant_id INT NOT NULL,
  quantity   INT DEFAULT 1,
  FOREIGN KEY (user_id)    REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (variant_id) REFERENCES product_variants(id)
);
GO

CREATE TABLE orders (
  id               INT IDENTITY(1,1) PRIMARY KEY,
  user_id          INT NOT NULL,
  total_amount     DECIMAL(10,2) NOT NULL,
  status           NVARCHAR(20) DEFAULT 'pending',
  payment_status   NVARCHAR(20) DEFAULT 'unpaid',
  shipping_address NVARCHAR(MAX),
  phone            NVARCHAR(20),
  created_at       DATETIME DEFAULT GETDATE(),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
GO

CREATE TABLE order_items (
  id         INT IDENTITY(1,1) PRIMARY KEY,
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  variant_id INT NOT NULL,
  quantity   INT NOT NULL,
  price      DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id)   REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (variant_id) REFERENCES product_variants(id)
);
GO

-- Sample Admin (password: admin123)
INSERT INTO users (name, email, password, role) VALUES
(N'Admin', N'admin@tshirtshop.com',
 N'$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', N'admin');
GO

INSERT INTO products (name, description, price, image_url) VALUES
(N'Classic White Tee',  N'Simple white t-shirt', 15.00, N'/uploads/white.jpg'),
(N'Black Graphic Tee',  N'Cool graphic on black', 18.00, N'/uploads/black.jpg'),
(N'Striped Blue Shirt', N'Navy and white stripes', 20.00, N'/uploads/blue.jpg');
GO

INSERT INTO product_variants (product_id, size, color, stock) VALUES
(1,N'S',N'White',50),(1,N'M',N'White',80),(1,N'L',N'White',60),
(2,N'M',N'Black',40),(2,N'L',N'Black',55),(2,N'XL',N'Black',30),
(3,N'S',N'Blue',25),(3,N'M',N'Blue',45),(3,N'L',N'Blue',35);
GO

PRINT 'tshirt_shop schema created!';
GO
