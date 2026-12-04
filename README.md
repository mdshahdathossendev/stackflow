# Stackflow Store

A responsive storefront and lightweight admin panel for managing products and orders. The project is built with HTML, Tailwind CSS, and vanilla JavaScript.

## Features

- Browse products and place orders from the storefront
- Manage products, stock, and orders from the admin panel
- Filter and sort product and order lists
- View sales, order, and stock summaries on the dashboard
- Responsive layouts for mobile, tablet, and desktop
- Save demo data in browser `localStorage`

## Getting started

### Requirements

- Node.js
- npm

### Install and build

```bash
npm install
npm run build
```

The build command generates `src/css/tailwind.css`. Open `src/index.html` in a browser to view the storefront. For live CSS rebuilding while editing, run:

```bash
npm run dev
```

## Admin pages

Open the storefront, then choose **Admin panel**, or open these pages directly:

| Page | File |
| --- | --- |
| Dashboard | `src/page/deshbord.html` |
| Add product | `src/page/addprodect.html` |
| All products | `src/page/allproduct.html` |
| All orders | `src/page/allorder.html` |

## Data storage

Products and orders are stored in the browser's `localStorage`. This is suitable for a local demo, but data is not shared between browsers or devices. A production store would need a server and database for shared, persistent data.

## Deployment

The included `vercel.json` runs `npm run build` and publishes the `src` directory.

## Project structure

```text
src/
├── index.html          # Storefront
├── AI_USAGE.md         # Reusable AI prompts for this project
├── css/
│   ├── desbord.css     # Tailwind CSS input
│   └── tailwind.css    # Generated stylesheet
├── js/                 # Store, dashboard, product, and order logic
└── page/               # Admin pages
```

See [AI_USAGE.md](src/AI_USAGE.md) for reusable prompts.
