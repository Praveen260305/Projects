const UNSPLASH_ACCESS_KEY = "O1jee67_PHMNShbPCb4Ancs4s17QmwelYxeRKLKqXB8";
const WEATHER_API_KEY = "b5e3434d62460132b73d2564853b428b";

// Tourist places database
const touristSpots = {
  paris: ["Eiffel Tower","Louvre Museum","Notre-Dame Cathedral","Seine River Cruise"],
  goa: ["Baga Beach","Calangute Beach","Basilica of Bom Jesus","Dudhsagar Waterfalls"],
  bali: ["Uluwatu Temple","Tegallalang Rice Terrace","Tanah Lot","Mount Batur"],
  switzerland: ["Matterhorn","Lake Geneva","Jungfrau Region","Interlaken"]
};

// Best time database
const bestTime = {
  paris: "April to June & September to November",
  goa: "November to February",
  bali: "April to October",
  switzerland: "June to September for hiking, December to March for skiing"
};

// Escape HTML helper
function escapeHTML(str) {
  if (!str && str !== 0) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Show login page initially
const loginPageEl = document.getElementById("loginPage");
if (loginPageEl) loginPageEl.style.display = "flex";

function login() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (name && email && password) {
    localStorage.setItem("user", name);
    loginPageEl.style.display = "none";
    document.getElementById("searchPage").classList.add("active");
    loadFavorites();
  } else {
    alert("Please fill all fields!");
  }
}

// Search destination
async function searchDestination() {
  const rawQuery = document.getElementById("searchInput").value.trim();
  if (!rawQuery) {
    alert("Enter a destination!");
    return;
  }
  const query = rawQuery;
  const resultsDiv = document.getElementById("searchResults");
  resultsDiv.innerHTML = `<h2>Loading ${escapeHTML(query)}...</h2>`;

  try {
    const placeKey = query.toLowerCase();

    // Unsplash Images
    const unsplashUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query + " tourist")}&client_id=${UNSPLASH_ACCESS_KEY}&per_page=6&order_by=popular`;
    const unsplashRes = await fetch(unsplashUrl);
    if (!unsplashRes.ok) throw new Error(`Unsplash error: ${unsplashRes.status}`);
    const unsplashData = await unsplashRes.json();

    // Weather
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(query)}&appid=${WEATHER_API_KEY}&units=metric`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = weatherRes.ok ? await weatherRes.json() : null;

    // Wikipedia Info
    const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
    const wikiRes = await fetch(wikiUrl);
    const wikiData = wikiRes.ok ? await wikiRes.json() : {};

    // Ensure 6 images
    const results = unsplashData.results || [];
    let imagesArray = results.slice(0, 6);
    while (imagesArray.length < 6 && results[0]) imagesArray.push(results[0]);

    const imagesHTML = imagesArray
      .map(img => `<img src="${escapeHTML(img.urls?.small || '')}" alt="${escapeHTML(query)}">`)
      .join('');
    const bgImage = imagesArray[0]?.urls?.regular || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80";

    resultsDiv.innerHTML = `
      <div class="place-card" style="background-image:url('${escapeHTML(bgImage)}')">
        <div class="place-card-overlay">
          <h2>${escapeHTML(query)} <button onclick="addFavorite('${escapeHTML(query)}')">💖 Save</button></h2>

          <h3>Beautiful Views of ${escapeHTML(query)}</h3>
          <div class="place-images">${imagesHTML}</div>

          <h3>📅 Best Time to Visit</h3>
          <p>${escapeHTML(bestTime[placeKey] || "Spring or Autumn is usually best.")}</p>

          <h3>🌦 Current Weather</h3>
          <p>${weatherData && weatherData.main ? `${escapeHTML(weatherData.main.temp)}°C, ${escapeHTML(weatherData.weather?.[0]?.description || '')}` : "Not found"}</p>

          <h3>🏛 Top Tourist Attractions</h3>
          <ul>${(touristSpots[placeKey] || ["Explore local landmarks and hidden gems."]).map(spot => `<li>${escapeHTML(spot)}</li>`).join('')}</ul>

          <h3>About ${escapeHTML(query)}</h3>
          <p>${escapeHTML(wikiData.extract || "No detailed information available.")}</p>
        </div>
      </div>
    `;
  } catch (error) {
    resultsDiv.innerHTML = `<p style="color:red;">Error fetching data. Please try again.</p>`;
    console.error(error);
  }
}

// Favorites Functions
function addFavorite(place) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  if (!favorites.includes(place)) favorites.push(place);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  loadFavorites();
}

function removeFavorite(place) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  favorites = favorites.filter(fav => fav !== place);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  loadFavorites();
}

function loadFavorites() {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  const list = document.getElementById("favoritesList");
  if (!list) return;

  if (favorites.length === 0) {
    list.innerHTML = "<p>No favorites yet.</p>";
    return;
  }

  list.innerHTML = favorites
    .map(place => `<li>${escapeHTML(place)} <button onclick="removeFavorite('${escapeHTML(place)}')">❌ Remove</button></li>`)
    .join('');
}

function toggleFavorites() {
  const favSection = document.getElementById("favoritesSection");
  if (!favSection) return;
  favSection.style.display = favSection.style.display === "block" ? "none" : "block";
  if (favSection.style.display === "block") loadFavorites();
}
