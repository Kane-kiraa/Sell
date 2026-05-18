# T-Shirt Shop API Reference

Base URL: http://localhost:5000/api

## AUTH
| Method | Endpoint           | Body                          | Auth |
|--------|--------------------|-------------------------------|------|
| POST   | /auth/register     | name, email, password         | ❌   |
| POST   | /auth/login        | email, password               | ❌   |

## PRODUCTS
| Method | Endpoint           | Query/Body                    | Auth         |
|--------|--------------------|-------------------------------|--------------|
| GET    | /products          | ?search= &size= &color=       | ❌           |
| GET    | /products/:id      | —                             | ❌           |
| POST   | /products          | name,price,description,image  | Admin JWT    |
| PUT    | /products/:id      | (same as above)               | Admin JWT    |
| DELETE | /products/:id      | —                             | Admin JWT    |

## CART
| Method | Endpoint   | Body                          | Auth    |
|--------|------------|-------------------------------|---------|
| GET    | /cart      | —                             | JWT     |
| POST   | /cart      | productId, variantId, quantity| JWT     |
| PUT    | /cart/:id  | quantity                      | JWT     |
| DELETE | /cart/:id  | —                             | JWT     |

## ORDERS
| Method | Endpoint              | Body/Notes                   | Auth     |
|--------|-----------------------|------------------------------|----------|
| POST   | /orders               | shippingAddress, phone       | JWT      |
| GET    | /orders/my            | —                            | JWT      |
| GET    | /orders               | All orders                   | Admin JWT|
| PUT    | /orders/:id/status    | status, paymentStatus        | Admin JWT|
