// ==========================================
// TASKFLOW
// PRUEBAS DE API EXTERNA - CLIMA
// JEST + SUPERTEST
// ==========================================

const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../server");

const User = require("../models/User");


// ==========================================
// TIMEOUT
// ==========================================

jest.setTimeout(20000);


// ==========================================
// DATOS DE PRUEBA
// ==========================================

const usuarioPrueba = {

  name:
    "Usuario Weather Jest",

  email:
    "weather.jest.taskflow@example.com",

  password:
    "Password123"

};


let token;


// ==========================================
// RESPUESTA MOCK - GEOCODIFICACION
// ==========================================

const geocodingMock = {

  results: [

    {

      id:
        4004898,

      name:
        "Hermosillo",

      latitude:
        29.08874,

      longitude:
        -110.96677,

      timezone:
        "America/Hermosillo",

      country:
        "México",

      admin1:
        "Estado de Sonora"

    }

  ]

};


// ==========================================
// RESPUESTA MOCK - CLIMA
// ==========================================

const climaMock = {

  latitude:
    29.0875,

  longitude:
    -110.9625,

  timezone:
    "America/Hermosillo",

  current_units: {

    time:
      "iso8601",

    interval:
      "seconds",

    temperature_2m:
      "°C",

    relative_humidity_2m:
      "%",

    apparent_temperature:
      "°C",

    precipitation:
      "mm",

    weather_code:
      "wmo code",

    wind_speed_10m:
      "km/h"

  },

  current: {

    time:
      "2026-11-29T01:00",

    interval:
      900,

    temperature_2m:
      20.7,

    relative_humidity_2m:
      28,

    apparent_temperature:
      18.4,

    precipitation:
      0,

    weather_code:
      0,

    wind_speed_10m:
      3.5

  }

};


// ==========================================
// PREPARACION
// ==========================================

beforeAll(async () => {

  if (
    mongoose.connection.readyState === 0
  ) {

    await mongoose.connect(

      process.env.MONGODB_URI,

      {
        serverSelectionTimeoutMS:
          5000
      }

    );

  }


  // Eliminar usuario de pruebas anteriores

  await User.deleteOne({

    email:
      usuarioPrueba.email

  });


  // Crear usuario de prueba

  const respuesta =
    await request(app)

      .post(
        "/api/auth/register"
      )

      .send(
        usuarioPrueba
      );


  if (
    respuesta.statusCode !== 201
  ) {

    throw new Error(

      `No fue posible preparar el usuario de clima: ${
        JSON.stringify(
          respuesta.body
        )
      }`

    );

  }


  token =
    respuesta.body.token;

});


// ==========================================
// RESTAURAR MOCKS
// ==========================================

afterEach(() => {

  jest.restoreAllMocks();

});


// ==========================================
// LIMPIEZA FINAL
// ==========================================

afterAll(async () => {

  await User.deleteOne({

    email:
      usuarioPrueba.email

  });


  await mongoose.connection.close();

});


// ==========================================
// SUITE
// ==========================================

describe(
  "API externa de clima de TaskFlow",
  () => {


    // ======================================
    // SIN JWT
    // ======================================

    test(
      "Debe rechazar la consulta de clima sin JWT",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/weather?city=Hermosillo"
            );


        expect(
          respuesta.statusCode
        ).toBe(401);


        expect(
          respuesta.body.success
        ).toBe(false);

      }
    );


    // ======================================
    // SIN CIUDAD
    // ======================================

    test(
      "Debe rechazar una consulta sin ciudad",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/weather"
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            );


        expect(
          respuesta.statusCode
        ).toBe(400);


        expect(
          respuesta.body.success
        ).toBe(false);


        expect(
          respuesta.body.message
        ).toMatch(
          /ciudad v[aá]lida/i
        );

      }
    );


    // ======================================
    // CIUDAD INEXISTENTE
    // ======================================

    test(
      "Debe responder 404 si la ciudad no existe",
      async () => {

        jest
          .spyOn(
            global,
            "fetch"
          )
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () => ({
                results: []
              })

          });


        const respuesta =
          await request(app)

            .get(
              "/api/weather?city=CiudadInexistente123"
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            );


        expect(
          respuesta.statusCode
        ).toBe(404);


        expect(
          respuesta.body.success
        ).toBe(false);


        expect(
          respuesta.body.message
        ).toMatch(
          /no se encontr[oó] la ciudad/i
        );


        expect(
          global.fetch
        ).toHaveBeenCalledTimes(1);

      }
    );


    // ======================================
    // CONSULTA CORRECTA
    // ======================================

    test(
      "Debe consultar correctamente el clima de Hermosillo",
      async () => {

        const fetchMock =
          jest.spyOn(
            global,
            "fetch"
          );


        // Geocodificacion

        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () =>
                geocodingMock

          });


        // Clima

        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () =>
                climaMock

          });


        const respuesta =
          await request(app)

            .get(
              "/api/weather?city=Hermosillo"
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            );


        expect(
          respuesta.statusCode
        ).toBe(200);


        expect(
          respuesta.body.success
        ).toBe(true);


        expect(
          respuesta.body.source
        ).toBe(
          "Open-Meteo"
        );


        expect(
          global.fetch
        ).toHaveBeenCalledTimes(2);

      }
    );


    // ======================================
    // UBICACION
    // ======================================

    test(
      "Debe devolver correctamente la ubicacion consultada",
      async () => {

        const fetchMock =
          jest.spyOn(
            global,
            "fetch"
          );


        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () =>
                geocodingMock

          });


        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () =>
                climaMock

          });


        const respuesta =
          await request(app)

            .get(
              "/api/weather?city=Hermosillo"
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            );


        expect(
          respuesta.statusCode
        ).toBe(200);


        expect(
          respuesta.body.location.name
        ).toBe(
          "Hermosillo"
        );


        expect(
          respuesta.body.location.state
        ).toBe(
          "Estado de Sonora"
        );


        expect(
          respuesta.body.location.country
        ).toBe(
          "México"
        );


        expect(
          respuesta.body.location.latitude
        ).toBe(
          29.08874
        );


        expect(
          respuesta.body.location.longitude
        ).toBe(
          -110.96677
        );

      }
    );


    // ======================================
    // DATOS METEOROLOGICOS
    // ======================================

    test(
      "Debe devolver temperatura, humedad, precipitacion y viento",
      async () => {

        const fetchMock =
          jest.spyOn(
            global,
            "fetch"
          );


        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () =>
                geocodingMock

          });


        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () =>
                climaMock

          });


        const respuesta =
          await request(app)

            .get(
              "/api/weather?city=Hermosillo"
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            );


        expect(
          respuesta.statusCode
        ).toBe(200);


        expect(
          respuesta.body.weather.temperature
        ).toBe(20.7);


        expect(
          respuesta.body.weather.apparentTemperature
        ).toBe(18.4);


        expect(
          respuesta.body.weather.humidity
        ).toBe(28);


        expect(
          respuesta.body.weather.precipitation
        ).toBe(0);


        expect(
          respuesta.body.weather.windSpeed
        ).toBe(3.5);


        expect(
          respuesta.body.weather.weatherCode
        ).toBe(0);

      }
    );


    // ======================================
    // UNIDADES
    // ======================================

    test(
      "Debe devolver las unidades meteorologicas",
      async () => {

        const fetchMock =
          jest.spyOn(
            global,
            "fetch"
          );


        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () =>
                geocodingMock

          });


        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () =>
                climaMock

          });


        const respuesta =
          await request(app)

            .get(
              "/api/weather?city=Hermosillo"
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            );


        expect(
          respuesta.statusCode
        ).toBe(200);


        expect(
          respuesta.body.units.temperature
        ).toBe("°C");


        expect(
          respuesta.body.units.humidity
        ).toBe("%");


        expect(
          respuesta.body.units.precipitation
        ).toBe("mm");


        expect(
          respuesta.body.units.windSpeed
        ).toBe("km/h");

      }
    );


    // ======================================
    // ERROR DE GEOCODIFICACION
    // ======================================

    test(
      "Debe manejar un error del servicio de geocodificacion",
      async () => {

        /*
          Todos los intentos fallan.

          Usamos mockResolvedValue y no
          mockResolvedValueOnce porque
          weatherController realiza hasta
          3 intentos.
        */

        jest
          .spyOn(
            global,
            "fetch"
          )
          .mockResolvedValue({

            ok:
              false,

            status:
              503

          });


        const respuesta =
          await request(app)

            .get(
              "/api/weather?city=Hermosillo"
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            );


        expect(
          respuesta.statusCode
        ).toBe(502);


        expect(
          respuesta.body.success
        ).toBe(false);


        expect(
          respuesta.body.message
        ).toMatch(
          /informaci[oó]n meteorol[oó]gica/i
        );


        expect(
          global.fetch
        ).toHaveBeenCalledTimes(3);

      }
    );


    // ======================================
    // ERROR DEL SERVICIO METEOROLOGICO
    // ======================================

    test(
      "Debe manejar un error del servicio meteorologico",
      async () => {

        const fetchMock =
          jest.spyOn(
            global,
            "fetch"
          );


        // Primera llamada:
        // Geocodificacion correcta.

        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () =>
                geocodingMock

          });


        /*
          Las siguientes llamadas representan
          los 3 intentos contra Forecast.
        */

        fetchMock
          .mockResolvedValue({

            ok:
              false,

            status:
              503

          });


        const respuesta =
          await request(app)

            .get(
              "/api/weather?city=Hermosillo"
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            );


        expect(
          respuesta.statusCode
        ).toBe(502);


        expect(
          respuesta.body.success
        ).toBe(false);


        expect(
          respuesta.body.message
        ).toMatch(
          /informaci[oó]n meteorol[oó]gica/i
        );


        /*
          Total:
          1 geocodificacion
          +
          3 intentos forecast
          =
          4 llamadas.
        */

        expect(
          global.fetch
        ).toHaveBeenCalledTimes(4);

      }
    );


    // ======================================
    // RESPUESTA INCOMPLETA
    // ======================================

    test(
      "Debe manejar una respuesta meteorologica incompleta",
      async () => {

        const fetchMock =
          jest.spyOn(
            global,
            "fetch"
          );


        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () =>
                geocodingMock

          });


        fetchMock
          .mockResolvedValueOnce({

            ok:
              true,

            status:
              200,

            json:
              async () => ({

                timezone:
                  "America/Hermosillo"

              })

          });


        const respuesta =
          await request(app)

            .get(
              "/api/weather?city=Hermosillo"
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            );


        expect(
          respuesta.statusCode
        ).toBe(502);


        expect(
          respuesta.body.success
        ).toBe(false);


        expect(
          respuesta.body.message
        ).toMatch(
          /informaci[oó]n meteorol[oó]gica/i
        );

      }
    );


  }
);