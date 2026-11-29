// ==========================================
// TASKFLOW
// PANEL DE CLIMA
// API EXTERNA: OPEN-METEO
// ==========================================

import {
  useState
} from "react";

import {
  obtenerClima
} from "../services/api";


function WeatherPanel() {

  // ========================================
  // ESTADOS
  // ========================================

  const [
    ciudad,
    setCiudad
  ] = useState("Hermosillo");


  const [
    clima,
    setClima
  ] = useState(null);


  const [
    mensaje,
    setMensaje
  ] = useState("");


  const [
    cargando,
    setCargando
  ] = useState(false);


  // ========================================
  // DESCRIPCIÓN DEL CÓDIGO METEOROLÓGICO
  // ========================================

  const obtenerDescripcion = (
    codigo
  ) => {

    const descripciones = {

      0: "Despejado",

      1: "Principalmente despejado",

      2: "Parcialmente nublado",

      3: "Nublado",

      45: "Niebla",

      48: "Niebla con escarcha",

      51: "Llovizna ligera",

      53: "Llovizna moderada",

      55: "Llovizna intensa",

      61: "Lluvia ligera",

      63: "Lluvia moderada",

      65: "Lluvia intensa",

      71: "Nevada ligera",

      73: "Nevada moderada",

      75: "Nevada intensa",

      80: "Chubascos ligeros",

      81: "Chubascos moderados",

      82: "Chubascos intensos",

      95: "Tormenta",

      96: "Tormenta con granizo",

      99: "Tormenta intensa con granizo"

    };


    return (
      descripciones[codigo] ||
      "Condición meteorológica"
    );

  };


  // ========================================
  // CONSULTAR CLIMA
  // ========================================

  const manejarConsulta =
    async (evento) => {

      evento.preventDefault();


      setMensaje("");


      const ciudadLimpia =
        ciudad.trim();


      // Validar ciudad

      if (
        ciudadLimpia.length < 2
      ) {

        setMensaje(
          "Ingresa una ciudad válida."
        );

        return;

      }


      setCargando(true);


      try {

        // Consultar backend TaskFlow

        const respuesta =
          await obtenerClima(
            ciudadLimpia
          );


        setClima(
          respuesta
        );


      } catch (error) {

        setClima(null);


        setMensaje(
          error.message ||
          "No fue posible consultar el clima."
        );


      } finally {

        setCargando(false);

      }

    };


  // ========================================
  // INTERFAZ
  // ========================================

  return (

    <section className="weather-card">


      {/* ====================================
          ENCABEZADO
      ==================================== */}

      <div className="section-header">

        <div>

          <h2>
            Clima para planificación
          </h2>


          <p>
            Consulta las condiciones actuales
            para apoyar la organización de
            tus actividades.
          </p>

        </div>

      </div>


      {/* ====================================
          BUSCADOR DE CIUDAD
      ==================================== */}

      <form
        className="weather-search"
        onSubmit={manejarConsulta}
      >

        <div className="form-group">

          <label
            htmlFor="weather-city"
          >
            Ciudad
          </label>


          <div className="weather-search-row">

            <input
              type="text"
              id="weather-city"
              name="city"
              value={ciudad}
              onChange={
                (evento) =>
                  setCiudad(
                    evento.target.value
                  )
              }
              placeholder="Ej. Hermosillo"
              disabled={cargando}
              required
            />


            <button
              type="submit"
              className="btn-primary weather-button"
              disabled={cargando}
            >

              {
                cargando
                  ? "Consultando..."
                  : "Consultar"
              }

            </button>

          </div>

        </div>

      </form>


      {/* ====================================
          MENSAJE DE ERROR
      ==================================== */}

      {
        mensaje && (

          <p
            className="form-message error"
            role="alert"
          >
            {mensaje}
          </p>

        )
      }


      {/* ====================================
          ESTADO INICIAL
      ==================================== */}

      {
        !clima &&
        !mensaje &&
        !cargando && (

          <div className="weather-empty">

            <p>
              Consulta una ciudad para mostrar
              las condiciones meteorológicas actuales.
            </p>

          </div>

        )
      }


      {/* ====================================
          RESULTADO
      ==================================== */}

      {
        clima && (

          <div className="weather-result">


            {/* ==============================
                UBICACIÓN
            ============================== */}

            <div className="weather-location">

              <div>

                <h3>
                  {clima.location.name}
                </h3>


                <p>

                  {
                    [
                      clima.location.state,
                      clima.location.country
                    ]
                      .filter(Boolean)
                      .join(", ")
                  }

                </p>

              </div>


              <span className="weather-source">

                Fuente: {clima.source}

              </span>

            </div>


            {/* ==============================
                TEMPERATURA
            ============================== */}

            <div className="weather-main">

              <div className="weather-temperature">

                <span className="weather-temperature-value">

                  {
                    clima.weather.temperature
                  }

                </span>


                <span className="weather-temperature-unit">

                  {
                    clima.units.temperature
                  }

                </span>

              </div>


              <div className="weather-condition">

                <strong>

                  {
                    obtenerDescripcion(
                      clima.weather.weatherCode
                    )
                  }

                </strong>


                <span>

                  Sensación térmica:{" "}

                  {
                    clima.weather
                      .apparentTemperature
                  }

                  {
                    clima.units.temperature
                  }

                </span>

              </div>

            </div>


            {/* ==============================
                INFORMACIÓN DETALLADA
            ============================== */}

            <div className="weather-grid">


              {/* Humedad */}

              <article className="weather-detail">

                <span className="weather-detail-label">
                  Humedad
                </span>


                <strong>

                  {
                    clima.weather.humidity
                  }

                  {
                    clima.units.humidity
                  }

                </strong>

              </article>


              {/* Precipitación */}

              <article className="weather-detail">

                <span className="weather-detail-label">
                  Precipitación
                </span>


                <strong>

                  {
                    clima.weather.precipitation
                  }

                  {" "}

                  {
                    clima.units.precipitation
                  }

                </strong>

              </article>


              {/* Viento */}

              <article className="weather-detail">

                <span className="weather-detail-label">
                  Viento
                </span>


                <strong>

                  {
                    clima.weather.windSpeed
                  }

                  {" "}

                  {
                    clima.units.windSpeed
                  }

                </strong>

              </article>


            </div>


            {/* ==============================
                HORA DE ACTUALIZACIÓN
            ============================== */}

            {
              clima.weather.time && (

                <p className="weather-update">

                  Información actualizada:{" "}

                  <strong>
                    {
                      clima.weather.time
                    }
                  </strong>

                </p>

              )
            }


            {/* ==============================
                ATRIBUCIÓN
            ============================== */}

            <p className="weather-attribution">

              Datos meteorológicos proporcionados
              por Open-Meteo.

            </p>


          </div>

        )
      }


    </section>

  );

}


export default WeatherPanel;