const apiKey = "e3eec79b4bb86e310c10479d4ddd8f41";

async function getWeather() {
    let city = document.getElementById("cityInput").value.trim();
    if (city === "") return showError("Please enter city or PIN");

    // City or PIN detection
    let url = "";
    if (!isNaN(city)) {
        url = `https://api.openweathermap.org/data/2.5/weather?zip=${city},in&appid=${apiKey}&units=metric`;
    } else {
        url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    }

    fetchWeather(url);
}

async function getLocationWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(pos => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;

            let url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

            fetchWeather(url);
        });
    } else {
        showError("GPS not supported");
    }
}

async function fetchWeather(url) {
    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod == "404") return showError("City not found");

        displayWeather(data);
        getForecast(data.coord.lat, data.coord.lon);
        changeBackground(data.weather[0].main);

    } catch (e) {
        showError("Network error");
    }
}

function displayWeather(data) {
    document.getElementById("weatherBox").innerHTML = `
        <h3>${data.name}</h3>
        <p>${data.weather[0].main}</p>
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
        <h2>${data.main.temp}°C</h2>
        <p>Humidity: ${data.main.humidity}%</p>
        <p>Wind: ${data.wind.speed} km/h</p>
    `;
}

async function getForecast(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    const res = await fetch(url);
    const data = await res.json();

    document.getElementById("forecastTitle").innerHTML = "5-Day Forecast";

    let out = "";
    for (let i = 0; i < data.list.length; i += 8) {
        out += `
            <div class="card">
                <p>${data.list[i].dt_txt.split(" ")[0]}</p>
                <img src="https://openweathermap.org/img/wn/${data.list[i].weather[0].icon}.png">
                <h4>${data.list[i].main.temp}°C</h4>
            </div>
        `;
    }

    document.getElementById("forecast").innerHTML = out;
}

function changeBackground(weather) {
    const body = document.body;

    if (weather.includes("Clear")) {
        body.style.background = "linear-gradient(135deg, #fbc531, #e1b12c)";
    } else if (weather.includes("Cloud")) {
        body.style.background = "linear-gradient(135deg, #95a5a6, #7f8c8d)";
    } else if (weather.includes("Rain")) {
        body.style.background = "linear-gradient(135deg, #74b9ff, #0984e3)";
    } else {
        body.style.background = "linear-gradient(135deg, #636e72, #2d3436)";
    }
}

function showError(msg) {
    document.getElementById("weatherBox").innerHTML = `<p class="error">${msg}</p>`;
}
