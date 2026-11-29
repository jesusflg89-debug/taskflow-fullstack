// ==========================================
// TASKFLOW
// CONTROLADOR DE CLIMA
// API EXTERNA: OPEN-METEO
// ==========================================


// ==========================================
// FETCH CON TIMEOUT Y REINTENTOS
// ==========================================

const fetchConReintento = async (
  url,
  intentos = 3
) => {

  let ultimoError;


  for (
    let intento = 1;
    intento <= intentos;
    intento++
  ) {

    try {

      const respuesta =
        await fetch(
          url,
          {
            signal:
              AbortSignal.timeout(
                15000
              )
          }
        );


      // Respuesta correcta

      if (respuesta.ok) {

        return respuesta;

      }


      // Error HTTP

      ultimoError =
        new Error(
          `Open-Meteo respondio HTTP ${respuesta.status}`
        );


      console.error(
        `Intento ${intento}:`,
        ultimoError.message
      );


      /*
        Los errores 4xx normalmente
        no mejoran mediante reintentos.

        Excepcion:
        429 = demasiadas solicitudes,
        por lo que si puede intentarse
        nuevamente.
      */

      if (
        respuesta.status < 500 &&
        respuesta.status !== 429
      ) {

        throw ultimoError;

      }


    } catch (error) {

      ultimoError =
        error;


      console.error(
        `Intento ${intento} fallido:`,
        error.message
      );


      if (error.cause) {

        console.error(
          "Causa:",
          error.cause
        );

      }

    }


    // Esperar antes del siguiente intento

    if (
      intento < intentos
    ) {

      await new Promise(
        (resolve) => {

          setTimeout(
            resolve,
            intento * 1000
          );

        }
      );

    }

  }


  throw ultimoError;

};


// ==========================================
// CONSULTAR CLIMA POR CIUDAD
// GET /api/weather?city=Hermosillo
// ==========================================

const obtenerClima = async (
  req,
  res
) => {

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
    // 1. GEOCODIFICACION
    // ======================================

    const geocodingURL =
      "https://geocoding-api.open-meteo.com/v1/search" +
      `?name=${encodeURIComponent(ciudad)}` +
      "&count=1" +
      "&language=es" +
      "&format=json";


    console.log(
      `Consultando ubicación: ${ciudad}`
    );


    const respuestaGeocoding =
      await fetchConReintento(
        geocodingURL
      );


    const datosGeocoding =
      await respuestaGeocoding.json();


    // ======================================
    // VALIDAR UBICACION
    // ======================================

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


    console.log(
      "Ubicación encontrada:",
      ubicacion.name,
      ubicacion.latitude,
      ubicacion.longitude
    );


    // ======================================
    // 2. CONSULTA METEOROLOGICA
    // ======================================

    const variablesActuales = [

      "temperature_2m",

      "relative_humidity_2m",

      "apparent_temperature",

      "precipitation",

      "weather_code",

      "wind_speed_10m"

    ].join(",");


    const weatherURL =
      "https://api.open-meteo.com/v1/forecast" +
      `?latitude=${ubicacion.latitude}` +
      `&longitude=${ubicacion.longitude}` +
      `&current=${variablesActuales}` +
      "&timezone=auto";


    console.log(
      `Consultando clima de ${ubicacion.name}`
    );


    const respuestaClima =
      await fetchConReintento(
        weatherURL
      );


    const datosClima =
      await respuestaClima.json();


    // ======================================
    // VALIDAR RESPUESTA DE CLIMA
    // ======================================

    if (
      !datosClima.current
    ) {

      throw new Error(
        "La API meteorológica no devolvió información actual"
      );

    }


    console.log(
      `Clima obtenido correctamente para ${ubicacion.name}`
    );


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
          ubicacion.admin1 ||
          null,

        country:
          ubicacion.country ||
          null,

        latitude:
          ubicacion.latitude,

        longitude:
          ubicacion.longitude,

        timezone:
          ubicacion.timezone ||
          datosClima.timezone ||
          null

      },

      weather: {

        temperature:
          datosClima
            .current
            .temperature_2m,

        apparentTemperature:
          datosClima
            .current
            .apparent_temperature,

        humidity:
          datosClima
            .current
            .relative_humidity_2m,

        precipitation:
          datosClima
            .current
            .precipitation,

        windSpeed:
          datosClima
            .current
            .wind_speed_10m,

        weatherCode:
          datosClima
            .current
            .weather_code,

        time:
          datosClima
            .current
            .time

      },

      units: {

        temperature:
          datosClima
            .current_units
            ?.temperature_2m ||
          "°C",

        humidity:
          datosClima
            .current_units
            ?.relative_humidity_2m ||
          "%",

        precipitation:
          datosClima
            .current_units
            ?.precipitation ||
          "mm",

        windSpeed:
          datosClima
            .current_units
            ?.wind_speed_10m ||
          "km/h"

      }

    });


  } catch (error) {

    // ======================================
    // LOG DETALLADO PARA PRODUCCION
    // ======================================

    console.error(
      "Error al consultar Open-Meteo:",
      error.message
    );


    if (
      error.cause
    ) {

      console.error(
        "Causa real:",
        error.cause
      );


      if (
        error.cause.code
      ) {

        console.error(
          "Codigo del error:",
          error.cause.code
        );

      }


      if (
        error.cause.errors
      ) {

        console.error(
          "Errores de conexion:",
          error.cause.errors
        );

      }

    }


    return res.status(502).json({

      success: false,

      message:
        "No fue posible obtener la información meteorológica"

    });

  }

};


// ==========================================
// EXPORTAR CONTROLADOR
// ==========================================

module.exports = {
  obtenerClima
};