import { useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:3000";

function App() {
  const [city, setCity] = useState("");
  const [trip, setTrip] = useState(null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!city.trim()) {
      setError("Enter a city to build your list.");
      return;
    }

    setLoading(true);
    try {
      // 1. The server gets the weather, builds the list and saves it
      const tripResponse = await axios.post(`${API}/trips`, {
        city: city.trim(),
      });

      // 2. Load the saved list (we need each item's id to tick it)
      const itemsResponse = await axios.get(
        `${API}/trips/${tripResponse.data.tripId}/items`
      );

      setTrip(tripResponse.data);
      setItems(itemsResponse.data);
      setCity("");
    } catch (err) {
      setError(err.response?.data?.error || "Could not reach the server");
    } finally {
      setLoading(false);
    }
  }

  async function toggleItem(item) {
    try {
      const response = await axios.patch(`${API}/items/${item.id}`, {
        is_packed: !item.is_packed,
      });
      // Swap the updated item into the list
      setItems(items.map((i) => (i.id === item.id ? response.data : i)));
    } catch (err) {
      setError("Could not update that item");
    }
  }

  const packed = items.filter((i) => i.is_packed).length;
  const percent = items.length ? Math.round((packed / items.length) * 100) : 0;

  return (
    <main className="app">
      <h1>Packing list</h1>
      <p className="lead">Enter a city and get a list built for its weather.</p>

      <form className="search" onSubmit={handleSubmit}>
        <label htmlFor="city" className="visually-hidden">
          Destination city
        </label>
        <input
          id="city"
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Where are you going?"
          autoComplete="off"
        />
        <button type="submit" disabled={loading}>
          {loading ? "Building list…" : "Build list"}
        </button>
      </form>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {trip ? (
        <section className="trip">
          <header className="trip-head">
            <div>
              <h2>{trip.city}</h2>
              <p className="trip-condition">{trip.condition}</p>
            </div>
            <p className="trip-temp">
              {Math.round(trip.temp)}
              <span>°C</span>
            </p>
          </header>

          <div className="progress">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${percent}%` }} />
            </div>
            <p className="progress-label">
              {items.length > 0 && packed === items.length
                ? "Ready to go"
                : `${packed} of ${items.length} packed`}
            </p>
          </div>

          <ul className="checklist">
            {items.map((item) => (
              <li key={item.id}>
                <label className={item.is_packed ? "item packed" : "item"}>
                  <input
                    type="checkbox"
                    checked={item.is_packed}
                    onChange={() => toggleItem(item)}
                  />
                  <span>{item.item_name}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="empty">
          Your list will appear here. It checks the current weather and adds
          what you'll need.
        </p>
      )}
    </main>
  );
}

export default App;