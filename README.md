# Weather Packing List

A full-stack web app that builds a packing checklist based on the current weather in any city. Enter a destination, and the app fetches the live weather, generates a list of items to pack, saves it to a database, and lets you tick items off as you pack.

![App screenshot](screenshots/app.png)

## Features

- Look up the current weather for any city (temperature and conditions)
- Automatically generates a packing list from the weather, using simple rules (rain gear for rain, warm layers for cold, sunscreen for hot and clear days, and so on)
- Saves every trip and its checklist to a PostgreSQL database
- Tick items on and off, with your progress saved and shown in a progress bar
- Friendly error messages for unknown cities or when the server can't be reached

## Tech stack

- **Frontend:** React (Vite), Axios
- **Backend:** Node.js, Express (ES modules)
- **Database:** PostgreSQL (`pg`)
- **External API:** [OpenWeather](https://openweathermap.org/api) current weather data

## How it works

1. The React app sends the city to the Express API (`POST /trips`).
2. The server asks OpenWeather for the current weather in metric units.
3. `Server/packingRules.js` turns the temperature and condition into a list of items.
4. The trip and its items are saved in PostgreSQL.
5. The client loads the saved checklist, and each tick sends a `PATCH` request so progress is stored.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- [PostgreSQL](https://www.postgresql.org/) running locally
- A free [OpenWeather API key](https://openweathermap.org/api)

### 1. Clone the repo

```bash
git clone https://github.com/harshalnk55/weather-packing-list.git
cd weather-packing-list
```

### 2. Set up the database

Create a database named `weather_app`, then create the tables:

```bash
psql -U postgres -c "CREATE DATABASE weather_app;"
psql -U postgres -d weather_app -f schema.sql
```

### 3. Set up the server

```bash
cd Server
npm install
```

Copy `.env.example` to a new file named `.env` and fill in your values:

```
OPENWEATHER_API_KEY=your_openweather_key
DB_PASSWORD=your_postgres_password
```

Start the server (it runs on port 3000):

```bash
node index.js
```

> The database user (`postgres`), host (`localhost`) and port (`5432`) are set in `Server/index.js`. Change them there if your setup is different.

### 4. Set up the client

In a second terminal:

```bash
cd Client
npm install
npm run dev
```

Open the address Vite prints (usually `http://localhost:5173`).

> The client expects the API at `http://localhost:3000`. This is set at the top of `Client/src/App.jsx`.

## API endpoints

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/trips` | Create a trip from `{ "city": "Paris" }`: fetches weather, builds and saves the checklist |
| GET | `/trips` | List all saved trips, newest first |
| GET | `/trips/:id/items` | Get the packing items for one trip |
| PATCH | `/items/:id` | Update an item's packed status with `{ "is_packed": true }` |
| DELETE | `/trips/:id` | Delete a trip and its items |

## Project structure

```
.
├── Client/            React app (Vite)
│   └── src/
│       ├── App.jsx    Main component: form, checklist, progress
│       └── App.css    Styles
├── Server/            Express API
│   ├── index.js       Routes and database connection
│   └── packingRules.js  Weather → packing list logic
└── schema.sql         Database tables
```

## Ideas for improvement

- Use the forecast for specific travel dates instead of current weather
- A recent-trips list with the option to delete old trips
- Let users add their own items to a checklist
- Deploy it (frontend on a static host, backend and database on a cloud provider)