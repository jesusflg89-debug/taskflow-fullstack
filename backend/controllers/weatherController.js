// ==========================================
// CONTROLADOR DE CLIMA
// API EXTERNA: OPEN-METEO
// ==========================================


// ==========================================
// CONSULTAR CLIMA POR CIUDAD
// GET /api/weather?city=Hermosillo
// ==========================================

const obtenerClima = async (req, res) => {

  try {

    const {
      city
    } = req.query;


    // ======================================
    // VALIDAR CIUDAD
    // ======================================

    if (
      !city ||
      typeof city !== "string" ||
      city.trim().length < 2
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Debes proporcionar una ciudad válida"

      });

    }


    const ciudad =
      city.trim();


    // ======================================
    // 1. GEOCODIFICACIÓN
    // ======================================

    const geocodingURL =
      "https://geocoding-api.open-meteo.com/v1/search" +
      `?name=${encodeURIComponent(ciudad)}` +
      "&count=1" +
      "&language=es" +
      "&format=json";


    const respuestaGeocoding =
      await fetch(geocodingURL);


    if (!respuestaGeocoding.ok) {

      throw new Error(
        "No fue posible consultar la ubicación"
      );

    }


    const datosGeocoding =
      await respuestaGeocoding.json();


    if (
      !datosGeocoding.results ||
      datosGeocoding.results.length === 0
    ) {

      return res.status(404).json({

        success: false,

        message:
          "No se encontró la ciudad solicitada"

      });

    }


    const ubicacion =
      datosGeocoding.results[0];


    // ======================================
    // 2. CONSULTA METEOROLÓGICA
    // ======================================

    const weatherURL =
      "https://api.open-meteo.com/v1/forecast" +
      `?latitude=${ubicacion.latitude}` +
      `&longitude=${ubicacion.longitude}` +
      "&current=" +
      [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "precipitation",
        "weather_code",
        "wind_speed_10m"
      ].join(",") +
      "&timezone=auto";


    const respuestaClima =
      await fetch(weatherURL);


    if (!respuestaClima.ok) {

      throw new Error(
        "No fue posible consultar el clima"
      );

    }


    const datosClima =
      await respuestaClima.json();


    if (!datosClima.current) {

      throw new Error(
        "La API meteorológica no devolvió información actual"
      );

    }


    // ======================================
    // RESPUESTA NORMALIZADA PARA TASKFLOW
    // ======================================

    return res.status(200).json({

      success: true,

      source:
        "Open-Meteo",

      location: {

        name:
          ubicacion.name,

        state:
          ubicacion.admin1 || null,

        country:
          ubicacion.country || null,

        latitude:
          ubicacion.latitude,

        longitude:
          ubicacion.longitude,

        timezone:
          ubicacion.timezone || null

      },

      weather: {

        temperature:
          datosClima.current.temperature_2m,

        apparentTemperature:
          datosClima.current.apparent_temperature,

        humidity:
          datosClima.current.relative_humidity_2m,

        precipitation:
          datosClima.current.precipitation,

        windSpeed:
          datosClima.current.wind_speed_10m,

        weatherCode:
          datosClima.current.weather_code,

        time:
          datosClima.current.time

      },

      units: {

        temperature:
          datosClima.current_units
            ?.temperature_2m || "°C",

        humidity:
          datosClima.current_units
            ?.relative_humidity_2m || "%",

        precipitation:
          datosClima.current_units
            ?.precipitation || "mm",

        windSpeed:
          datosClima.current_units
            ?.wind_speed_10m || "km/h"

      }

    });


  } catch (error) {

    console.error(
      "Error al consultar Open-Meteo:",
      error.message
    );


    return res.status(502).json({

      success: false,

      message:
        "No fue posible obtener la información meteorológica"

    });

  }

};


module.exports = {
  obtenerClima
};