<div align="center">

# ☕ NaNa Café

**A full-stack café website with online ordering and an admin dashboard**

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)

</div>

NaNa Café started as a static HTML, CSS and JavaScript website. It was rebuilt with **React and TypeScript**, keeping the original design, and extended with a REST API and a database.

## 📸 Screenshots

![Menu](screenshots/menu.png)
![Cart](screenshots/cart.png)
![Admin panel](screenshots/admin.png)

## ✨ Features

### For customers
- 🍰 Menu loaded from the database, with categories, an infinite slider and flip cards showing ingredients
- 🛒 Shopping cart with quantity controls, saved in the browser
- ✅ Visual feedback when an item is added to the cart
- 🧾 Ordering for **dine-in** (table number) or **delivery** (address)
- ✉️ Contact form

### For the café (`/admin`)
- 📦 View orders (auto-refreshes every 10 seconds) and update their status
- 🍽️ Add, edit and delete menu products
- 💬 Read and delete customer messages
- 🔒 Password-protected admin API

## 🛠 Tech Stack

| Layer    | Technology                        |
| -------- | --------------------------------- |
| Frontend | React, TypeScript, Vite, CSS      |
| Backend  | Node.js, Express, TypeScript      |
| Database | SQLite (built-in `node:sqlite`)   |

Order totals are calculated **on the server** from database prices, so they cannot be changed from the browser.

## 🚀 Getting Started

**Requirements:** Node.js 22.13 or newer

```bash
git clone https://github.com/AnisKomeili/NaNa-cafe-react.git
cd NaNa-cafe-react

npm install
cd backend
npm install
```

Create a `backend/.env` file:

```env
ADMIN_PASSWORD=choose_a_strong_password
```

Start the backend (inside `backend`):

```bash
npx tsx server.ts
```

Start the frontend in a second terminal (project root):

```bash
npm run dev
```

| Page        | URL                         |
| ----------- | --------------------------- |
| Website     | http://localhost:5173       |
| Admin panel | http://localhost:5173/admin |
| API         | http://localhost:5001       |

The database is created automatically and filled with the initial menu on first run.

## 🔌 API

| Method | Endpoint             | Description            | Admin |
| ------ | -------------------- | ---------------------- | :---: |
| GET    | `/api/health`        | Server status          |       |
| GET    | `/api/products`      | List products          |       |
| POST   | `/api/products`      | Add a product          |  🔒   |
| PUT    | `/api/products/:id`  | Update a product       |  🔒   |
| DELETE | `/api/products/:id`  | Delete a product       |  🔒   |
| POST   | `/api/orders`        | Place an order         |       |
| GET    | `/api/orders`        | List orders            |  🔒   |
| PATCH  | `/api/orders/:id`    | Change order status    |  🔒   |
| POST   | `/api/contact`       | Send a message         |       |
| GET    | `/api/messages`      | List messages          |  🔒   |
| DELETE | `/api/messages/:id`  | Delete a message       |  🔒   |

Admin requests send the password in the `x-admin-password` header.

## 🗺 Roadmap

- [ ] Image upload from the admin panel
- [ ] Rate limiting and stronger admin authentication
- [ ] Configurable API URL and deployment
- [ ] Delivery fee and online payment