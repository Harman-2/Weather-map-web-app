var map, layer, markers, lastMarker;

function initialize() {
    map = new OpenLayers.Map("map");
    layer = new OpenLayers.Layer.OSM();
    layer.tileOptions.crossOriginKeyword = null;
    map.addLayer(layer);

    // Add marker layer
    markers = new OpenLayers.Layer.Markers("Markers");
    map.addLayer(markers);

    // Default center
    var defaultLat = 32.75;
    var defaultLon = -97.13;
    var zoom = 8;

    var fromProjection = new OpenLayers.Projection("EPSG:4326");
    var toProjection = new OpenLayers.Projection("EPSG:900913");
    var centerPos = new OpenLayers.LonLat(defaultLon, defaultLat).transform(fromProjection, toProjection);
    map.setCenter(centerPos, zoom);

    // Add default marker & fetch weather
    addMarker(defaultLat, defaultLon);

    // Click event on map
    map.events.register("click", map, function (e) {
        var lonLat = map.getLonLatFromViewPortPx(e.xy).transform(
            map.getProjectionObject(),
            new OpenLayers.Projection("EPSG:4326")
        );

        addMarker(lonLat.lat, lonLat.lon);
    });
}

// Add marker at lat/lon and fetch weather
function addMarker(lat, lon) {
    // Remove last marker
    if (lastMarker) {
        markers.removeMarker(lastMarker);
        lastMarker = null;
    }

    // Add new marker
    var pos = new OpenLayers.LonLat(lon, lat).transform(
        new OpenLayers.Projection("EPSG:4326"),
        map.getProjectionObject()
    );
    lastMarker = new OpenLayers.Marker(pos);
    markers.addMarker(lastMarker);

    // Fetch weather
    requestWeather(lat, lon);
}

// Request weather via proxy.php
function requestWeather(lat, lon) {
    var xhr = new XMLHttpRequest();
    var url = "proxy.php?lat=" + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lon) + "&units=imperial";

    xhr.open("GET", url, true);
    xhr.setRequestHeader("Accept", "application/json");
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            var output = document.getElementById("output");
            if (xhr.status === 200) {
                try {
                    var data = JSON.parse(xhr.responseText);

                    if (data.cod && data.cod !== 200 && data.cod !== "200") {
                        output.innerHTML = "<b>Error:</b> " + (data.message || data.cod);
                        return;
                    }

                    var location = data.name || "Unknown location";
                    var country = data.sys && data.sys.country ? data.sys.country : "";
                    var desc = data.weather && data.weather[0] && data.weather[0].description ? data.weather[0].description : "N/A";
                    var temp = data.main && data.main.temp ? data.main.temp.toFixed(1) + " °F" : "N/A";
                    var humidity = data.main && data.main.humidity ? data.main.humidity + "%" : "N/A";
                    var wind = data.wind && data.wind.speed ? data.wind.speed + " mph" : "N/A";

                    // Choose an icon based on weather condition
let weatherIcon = "fa-cloud";

const condition = desc.toLowerCase();

if (condition.includes("clear")) {
    weatherIcon = "fa-sun";
}
else if (condition.includes("cloud")) {
    weatherIcon = "fa-cloud";
}
else if (condition.includes("rain")) {
    weatherIcon = "fa-cloud-rain";
}
else if (condition.includes("snow")) {
    weatherIcon = "fa-snowflake";
}
else if (condition.includes("storm") || condition.includes("thunder")) {
    weatherIcon = "fa-bolt";
}
else if (condition.includes("mist") || condition.includes("fog")) {
    weatherIcon = "fa-smog";
}

output.innerHTML = `

<div class="weather-title">

    <i class="fa-solid ${weatherIcon}" style="font-size:70px;color:#1976D2;"></i>

    <h2>${location}</h2>

    <p>${country}</p>

</div>

<div class="temp">

    <h1>${temp}</h1>

    <p>${desc}</p>

</div>

<div class="weather-grid">

    <div class="info-box">

        <i class="fa-solid fa-droplet"></i>

        <h3>Humidity</h3>

        <p>${humidity}</p>

    </div>

    <div class="info-box">

        <i class="fa-solid fa-wind"></i>

        <h3>Wind Speed</h3>

        <p>${wind}</p>

    </div>

    <div class="info-box">

        <i class="fa-solid fa-earth-americas"></i>

        <h3>Country</h3>

        <p>${country}</p>

    </div>

    <div class="info-box">

        <i class="fa-solid fa-cloud"></i>

        <h3>Condition</h3>

        <p>${desc}</p>

    </div>

</div>

<div class="coordinates">

    <h3>

        <i class="fa-solid fa-location-dot"></i>

        Coordinates

    </h3>

    <br>

    <p>

        ${lat.toFixed(4)} ,

        ${lon.toFixed(4)}

    </p>

</div>

`;
                } catch (err) {
                    output.innerHTML = "Error parsing response: " + err;
                }
            } else {
                output.innerHTML = "Request failed. Status: " + xhr.status;
            }
        }
    };
    xhr.send(null);
}
