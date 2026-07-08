 const apiKey = "8a7b008ca6333bab7ea80f346db83da0";
  const cityInput = document.getElementById("cityInput");
  const searchBtn = document.getElementById("searchBtn");
  const statusEl = document.getElementById("status");
  const report = document.getElementById("report");
 
  function tickClock(){
    const now = new Date();
    document.getElementById("clock").textContent =
      now.toLocaleDateString(undefined, { weekday:"short", month:"short", day:"numeric" }) +
      "  " + now.toLocaleTimeString(undefined, { hour:"2-digit", minute:"2-digit" });
  }
  tickClock();
  setInterval(tickClock, 30000);
 
  const icons = {
    Clear: `<svg viewBox="0 0 48 48" fill="none" stroke="#E8A33D" stroke-width="2"><circle cx="24" cy="24" r="9"/><g stroke-linecap="round"><line x1="24" y1="2" x2="24" y2="9"/><line x1="24" y1="39" x2="24" y2="46"/><line x1="2" y1="24" x2="9" y2="24"/><line x1="39" y1="24" x2="46" y2="24"/><line x1="8" y1="8" x2="13" y2="13"/><line x1="35" y1="35" x2="40" y2="40"/><line x1="40" y1="8" x2="35" y2="13"/><line x1="13" y1="35" x2="8" y2="40"/></g></svg>`,
    Clouds: `<svg viewBox="0 0 48 48" fill="none" stroke="#5FC9D6" stroke-width="2"><path d="M14 32a8 8 0 1 1 2-15.7A10 10 0 0 1 35 20a7 7 0 0 1-1 12H14z"/></svg>`,
    Rain: `<svg viewBox="0 0 48 48" fill="none" stroke="#5FC9D6" stroke-width="2"><path d="M14 26a8 8 0 1 1 2-15.7A10 10 0 0 1 35 14a7 7 0 0 1-1 12H14z"/><g stroke-linecap="round"><line x1="16" y1="34" x2="14" y2="41"/><line x1="24" y1="34" x2="22" y2="41"/><line x1="32" y1="34" x2="30" y2="41"/></g></svg>`,
    Drizzle: `<svg viewBox="0 0 48 48" fill="none" stroke="#5FC9D6" stroke-width="2"><path d="M14 26a8 8 0 1 1 2-15.7A10 10 0 0 1 35 14a7 7 0 0 1-1 12H14z"/><g stroke-linecap="round"><line x1="18" y1="34" x2="17" y2="38"/><line x1="26" y1="34" x2="25" y2="38"/></g></svg>`,
    Thunderstorm: `<svg viewBox="0 0 48 48" fill="none" stroke="#E8654A" stroke-width="2"><path d="M14 24a8 8 0 1 1 2-15.7A10 10 0 0 1 35 12a7 7 0 0 1-1 12H14z"/><path d="M25 30l-6 10h5l-3 6 8-11h-5z" fill="#E8654A" stroke="none"/></svg>`,
    Snow: `<svg viewBox="0 0 48 48" fill="none" stroke="#EDF1F7" stroke-width="2"><path d="M14 24a8 8 0 1 1 2-15.7A10 10 0 0 1 35 12a7 7 0 0 1-1 12H14z"/><g stroke-linecap="round"><line x1="18" y1="34" x2="18" y2="42"/><line x1="24" y1="34" x2="24" y2="42"/><line x1="30" y1="34" x2="30" y2="42"/></g></svg>`,
    Mist: `<svg viewBox="0 0 48 48" fill="none" stroke="#8FA3BC" stroke-width="2" stroke-linecap="round"><line x1="8" y1="18" x2="40" y2="18"/><line x1="6" y1="24" x2="42" y2="24"/><line x1="10" y1="30" x2="38" y2="30"/></svg>`
  };
  function iconFor(main){ return icons[main] || icons.Clouds; }
 
  function setStatus(msg, isError){
    statusEl.textContent = msg || "";
    statusEl.style.color = isError ? "var(--red)" : "var(--fog)";
  }
 
  function paintSunArc(sunriseMs, sunsetMs){
    const now = Date.now();
    let frac = (now - sunriseMs) / (sunsetMs - sunriseMs);
    frac = Math.max(0, Math.min(1, frac));
 
    const path = document.getElementById("arcProgress");
    const total = path.getTotalLength();
    path.setAttribute("stroke-dasharray", (total * frac) + " " + total);
 
    const point = document.getElementById("arcProgress").getPointAtLength(total * frac);
    const dot = document.getElementById("sunDot");
    dot.setAttribute("cx", point.x);
    dot.setAttribute("cy", point.y);
  }
 
  async function getData(cityName){
    const city = cityName || cityInput.value.trim();
    if(!city){
      setStatus("Enter a city name to take a reading.", true);
      return;
    }
    setStatus("Reading atmosphere…", false);
 
    try{
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
      );
      const data = await response.json();
 
      if(Number(data.cod) !== 200){
        report.classList.add("hidden");
        setStatus("City not found. Check the spelling and try again.", true);
        return;
      }
 
      const weatherInfo = {
        city: data.name,
        temperature: Math.round(data.main.temp),
        humidity: data.main.humidity,
        wind: data.wind.speed,
        clouds: data.clouds.all,
        feel: Math.round(data.main.feels_like),
        pressure: data.main.pressure,
        sunrise: data.sys.sunrise * 1000,
        sunset: data.sys.sunset * 1000,
        description: data.weather[0].main
      };
 
      document.getElementById("temp").textContent = weatherInfo.temperature;
      document.getElementById("city").textContent = weatherInfo.city;
      document.getElementById("condition").textContent = weatherInfo.description;
      document.getElementById("feels").textContent = weatherInfo.feel;
      document.getElementById("humidity").innerHTML = weatherInfo.humidity + "<small>%</small>";
      document.getElementById("wind").innerHTML = weatherInfo.wind + "<small>m/s</small>";
      document.getElementById("pressure").innerHTML = weatherInfo.pressure + "<small>hPa</small>";
      document.getElementById("clouds").innerHTML = weatherInfo.clouds + "<small>%</small>";
      document.getElementById("icon").innerHTML = iconFor(weatherInfo.description);
 
      document.getElementById("sunrise").textContent = new Date(weatherInfo.sunrise).toLocaleTimeString(undefined, {hour:"2-digit", minute:"2-digit"});
      document.getElementById("sunset").textContent = new Date(weatherInfo.sunset).toLocaleTimeString(undefined, {hour:"2-digit", minute:"2-digit"});
 
      report.classList.remove("hidden");
      setStatus("", false);
      paintSunArc(weatherInfo.sunrise, weatherInfo.sunset);
 
    }catch(err){
      report.classList.add("hidden");
      setStatus("Couldn't reach the weather service. Try again.", true);
    }
  }
 
  searchBtn.addEventListener("click", () => getData());
  cityInput.addEventListener("keydown", (e) => { if(e.key === "Enter") getData(); });
 
  getData("Karachi");