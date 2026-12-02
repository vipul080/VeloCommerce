# VeloCommerce Frontend

React storefront for the VeloCommerce Spring Boot API, built with Vite and React Router.

## Features

- One-click **Try the demo** login when the backend runs with `DEMO_MODE=true` (build with `VITE_DEMO_LOGIN=true`)
- Product photos (`imageUrl`) on cards, product pages, cart and orders, with a placeholder when a product has none
- Register / log in with JWT (token kept in `localStorage`, expired tokens log you out)
- Product catalogue with category filter, sorting and pagination
- Product detail page with quantity picker
- Cart: change quantities, remove items, place an order
- Order history with cancellation of `CONFIRMED` orders
- Admin area (role `ADMIN` only): create / edit / delete products, and move orders through
  `PENDING → CONFIRMED → SHIPPED → DELIVERED` or cancel them

## Running locally

Start the backend first (it listens on `http://localhost:8081` by default), then:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The dev server proxies every `/api` request to the backend, so no CORS
setup is needed in development.

To use a different backend, such as the deployed one, create `frontend/.env.local`:

```properties
VITE_PROXY_TARGET=https://velocommerce.onrender.com
```

## Production build

```bash
npm run build      # output in frontend/dist
```

When the built site is hosted on a different origin than the API:

1. Build with `VITE_API_BASE_URL=https://your-backend-host`.
2. Set `CORS_ALLOWED_ORIGINS=https://your-frontend-host` on the backend (comma-separated for several origins).

## Project structure

```text
src
├── api
│   └── client.js        # fetch wrapper, JWT handling, endpoint functions
├── components           # Layout, RequireAuth route guard, OrderCard, StatusBadge
├── context              # AuthContext (user/session), CartContext (cart + badge count)
├── pages                # Auth, Products, ProductDetail, Cart, Orders, Admin
├── format.js            # currency and date formatting
├── App.jsx              # routes
└── index.css            # styles
```
