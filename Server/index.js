import 'dotenv/config';
import express from 'express';
import pg from 'pg';
import cors from 'cors';
import axios from 'axios';
import { getPackingItems } from './packingRules.js';

const app = express();
const port = 3000;

app.use(express.json());
app.use(cors());

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "weather_app",
  password: process.env.DB_PASSWORD,
  port: 5432,
});

try{
   await db.connect();
   console.log("Connected to database");
} catch (error) {
    console.error("Failed to connect to database.", error.message)
}


app.post("/trips", async(req, res) => {
    try{
        console.log(req.body);
        const place = req.body.city
        if (!place) {
        return res.status(400).json({ error: "City is required" });
        }   
        const response = await axios.get("https://api.openweathermap.org/data/2.5/weather", { params: { q: place, units: "metric", appid: process.env.OPENWEATHER_API_KEY } });

        const temp = response.data.main.temp ;
        const condition = response.data.weather[0].main;
        const items = getPackingItems(temp, condition);

// 1. Save the trip and get its new id back
        const tripResult = await db.query("INSERT INTO trips (city, temp_celsius, weather_condition) VALUES ($1, $2, $3) RETURNING id",
        [place, temp, condition]
        );
        const tripId = tripResult.rows[0].id;

// 2. Save each packing item, linked to that trip
        for (const item of items) {
            await db.query("INSERT INTO packing_items (trip_id, item_name) VALUES ($1, $2)",
            [tripId, item]
        );
    }
        res.json({ tripId, city: place, temp, condition, items }
);

    } catch(error) {
        console.error("Failed to make request: ", error.message);
        
        if (error.response?.status === 404) {
    return res.status(404).json({ error: "City not found" });
    }
        res.status(500).json({error: "Something went wrong"})
    }
})


// Get one trip's checklist
app.get("/trips/:id/items", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      "SELECT * FROM packing_items WHERE trip_id = $1 ORDER BY id",
      [id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Failed to get items:", error.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// Tick an item on or off
app.patch("/items/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { is_packed } = req.body;
    const result = await db.query(
      "UPDATE packing_items SET is_packed = $1 WHERE id = $2 RETURNING *",
      [is_packed, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Item not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to update item:", error.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});


app.listen(port, () => {
    console.log(`Server running on port: ${port}`)
});