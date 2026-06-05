import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

/** Supabase */
const supabase = createClient(
  "https://qubulibkvhfhvxrjfivy.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF1YnVsaWJrdmhmaHZ4cmpmaXZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1MzQyOTMsImV4cCI6MjA5NjExMDI5M30.IOpz3ZAYi-TVQjC4kLguI9JjlbyrLNA9uXb6BzlRqjQ"
);

/** Kart */
const map = L.map("map").setView([59.744263, 10.204786], 16);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);

/** Markers */
const markers = new Map();

/** GLOBAL USER  */
const { data: { session } } = await supabase.auth.getSession();
const user = session?.user;

const isAdmin = user?.email === "mikkel.dahlman@gmail.com";

/** CREATE MARKER */
function createMarker(pin) {
  const marker = L.marker([pin.lat, pin.lng]).addTo(map);

  const container = document.createElement("div");

  const text = document.createElement("p");
  text.textContent = pin.message;
  container.appendChild(text);

  const isOwner = user?.id === pin.user_id;

  if (isAdmin || isOwner) {
    const btn = document.createElement("button");
    btn.textContent = "Slett pin";

    btn.onclick = async () => {
      const { error } = await supabase
        .from("markers")
        .delete()
        .eq("id", pin.id);

      if (error) {
        console.error(error);
        alert("Kunne ikke slette pin");
        return;
      }

      map.removeLayer(marker);
      markers.delete(pin.id);
    };

    container.appendChild(btn);
  }

  marker.bindPopup(container);
  markers.set(pin.id, marker);
}

/** LOAD MARKERS */
async function loadMarkers() {
  const { data, error } = await supabase
    .from("markers")
    .select("*");

  if (error) {
    console.error(error);
    return;
  }

  data.forEach(createMarker);
}

/** CLICK MAP → CREATE PIN */
async function onMapClick(e) {
  const message = prompt("Enter a message for this pin:");
  if (!message) return;

  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user;

  if (!user) {
    alert("Du må være logget inn");
    return;
  }

  const { data, error } = await supabase
    .from("markers")
    .insert({
      lat: e.latlng.lat,
      lng: e.latlng.lng,
      message,
      user_id: user.id
    })
    .select()
    .single();

  if (error) {
    console.error(error);
    alert("Kunne ikke lagre pin");
    return;
  }

  createMarker(data);
}

map.on("click", onMapClick);

/** INIT */
loadMarkers();