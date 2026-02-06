// Initialize Map
const map = L.map("map").setView([36.15, -86.8], 10);

// Add Tile Layer
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);

// Load Counties GeoJSON
fetch("data/counties.geojson")
  .then(res => res.json())
  .then(geoData => {
    const countyLayer = L.geoJSON(geoData, {
      style: { color: "blue", fillOpacity: 0.2 },
      onEachFeature: (feature, layer) => {
        if (feature.properties.name === "Davidson") {
          layer.on({
            mouseover: () => showHoverInfo(feature.properties.name),
            click: () => showCalendarPopup(feature.properties.name),
          });
        }
      },
    }).addTo(map);
  });

// Load Employee Data
let employeeData = {};
fetch("data/employees.json")
  .then(res => res.json())
  .then(data => (employeeData = data));

// Hover Info (simple console log for demo)
function showHoverInfo(countyName) {
  const employees = employeeData[countyName] || [];
  const statusList = employees.map(emp => `${emp.name}: ${emp.availability["2026-02-06"]}`).join(", ");
  console.log(`Hover - ${countyName}: ${statusList}`);
  alert(`Hover - ${countyName}: ${statusList}`);
}

// Calendar Popup
function showCalendarPopup(countyName) {
  const popup = document.getElementById("calendar-popup");
  const countyTitle = document.getElementById("popup-county");
  const calendarDiv = document.getElementById("employee-calendar");

  countyTitle.textContent = countyName;
  calendarDiv.innerHTML = "";

  const employees = employeeData[countyName] || [];

  employees.forEach(emp => {
    const empDiv = document.createElement("div");
    empDiv.style.marginBottom = "10px";
    let html = `<strong>${emp.name}</strong> - Products: ${emp.products.join(", ")}<br>`;
    html += "<ul>";
    for (const [date, status] of Object.entries(emp.availability)) {
      html += `<li>${date}: ${status}</li>`;
    }
    html += "</ul>";
    empDiv.innerHTML = html;
    calendarDiv.appendChild(empDiv);
  });

  popup.classList.remove("hidden");
}

// Close Popup
document.getElementById("close-popup").addEventListener("click", () => {
  document.getElementById("calendar-popup").classList.add("hidden");
});

// Search Functionality
document.getElementById("search-btn").addEventListener("click", () => {
  const query = document.getElementById("search").value.toLowerCase();
  const resultsDiv = document.getElementById("search-results");
  resultsDiv.innerHTML = "";

  for (const county in employeeData) {
    employeeData[county].forEach(emp => {
      const empMatch = emp.name.toLowerCase().includes(query);
      const dateMatch = Object.keys(emp.availability).some(d => d.includes(query));

      if (empMatch || dateMatch) {
        const div = document.createElement("div");
        div.innerHTML = `<strong>${emp.name}</strong> (${county}) - Products: ${emp.products.join(", ")}`;
        resultsDiv.appendChild(div);
      }
    });
  }
});
