// ==========================================
// TASKFLOW
// PRUEBAS AUTOMATIZADAS DE TAREAS
// JEST + SUPERTEST
// ==========================================

const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../server");

const User = require("../models/User");
const Task = require("../models/Task");


// ==========================================
// TIMEOUT
// ==========================================

jest.setTimeout(15000);


// ==========================================
// DATOS DE PRUEBA
// ==========================================

const usuarioPrueba = {
  name: "Usuario Tareas Jest",
  email: "tareas.jest.taskflow@example.com",
  password: "Password123"
};


const tareaPrueba = {
  title:
    "Preparar entrega Jest TaskFlow",

  description:
    "Tarea creada mediante una prueba automatizada.",

  priority:
    "high",

  dueDate:
    "2026-12-05"
};


let token;
let usuarioId;
let tareaId;


// ==========================================
// PREPARACION
// ==========================================

beforeAll(async () => {

  // Conectar MongoDB si no existe
  // una conexion activa.

  if (
    mongoose.connection.readyState === 0
  ) {

    await mongoose.connect(
      process.env.MONGODB_URI,
      {
        serverSelectionTimeoutMS: 5000
      }
    );

  }


  // Eliminar datos anteriores
  // del mismo usuario de prueba.

  const usuarioAnterior =
    await User.findOne({
      email: usuarioPrueba.email
    });


  if (usuarioAnterior) {

    await Task.deleteMany({
      owner: usuarioAnterior._id
    });


    await usuarioAnterior.deleteOne();

  }


  // Registrar usuario mediante
  // la API real de TaskFlow.

  const respuestaRegistro =
    await request(app)

      .post("/api/auth/register")

      .send(usuarioPrueba);


  if (
    respuestaRegistro.statusCode !== 201
  ) {

    throw new Error(
      `No fue posible preparar el usuario de prueba: ${
        JSON.stringify(
          respuestaRegistro.body
        )
      }`
    );

  }


  token =
    respuestaRegistro.body.token;


  usuarioId =
    respuestaRegistro.body.user.id;

});


// ==========================================
// LIMPIEZA FINAL
// ==========================================

afterAll(async () => {

  /*
    Eliminamos solamente los datos
    que pertenecen al usuario de prueba.
  */

  if (usuarioId) {

    await Task.deleteMany({
      owner: usuarioId
    });

  }


  await User.deleteOne({
    email: usuarioPrueba.email
  });


  await mongoose.connection.close();

});


// ==========================================
// SUITE CRUD DE TAREAS
// ==========================================

describe(
  "CRUD de tareas de TaskFlow",
  () => {


    // ======================================
    // CREATE
    // ======================================

    test(
      "Debe crear una tarea con prioridad y fecha de vencimiento",
      async () => {

        const respuesta =
          await request(app)

            .post("/api/tasks")

            .set(
              "Authorization",
              `Bearer ${token}`
            )

            .send(tareaPrueba);


        expect(
          respuesta.statusCode
        ).toBe(201);


        expect(
          respuesta.body.success
        ).toBe(true);


        expect(
          respuesta.body.message
        ).toMatch(
          /tarea creada correctamente/i
        );


        expect(
          respuesta.body.task.title
        ).toBe(
          tareaPrueba.title
        );


        expect(
          respuesta.body.task.priority
        ).toBe("high");


        expect(
          respuesta.body.task.completed
        ).toBe(false);


        expect(
          respuesta.body.task.dueDate
        ).toBe(
          "2026-12-05T00:00:00.000Z"
        );


        expect(
          respuesta.body.task.owner
        ).toBe(
          usuarioId.toString()
        );


        tareaId =
          respuesta.body.task._id;

      }
    );


    // ======================================
    // READ - TODAS
    // ======================================

    test(
      "Debe consultar las tareas del usuario autenticado",
      async () => {

        const respuesta =
          await request(app)

            .get("/api/tasks")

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
          Array.isArray(
            respuesta.body.tasks
          )
        ).toBe(true);


        expect(
          respuesta.body.total
        ).toBeGreaterThanOrEqual(1);


        expect(
          respuesta.body
        ).toHaveProperty(
          "pagination"
        );


        expect(
          respuesta.body.pagination.page
        ).toBe(1);

      }
    );


    // ======================================
    // READ - POR ID
    // ======================================

    test(
      "Debe consultar una tarea por su identificador",
      async () => {

        const respuesta =
          await request(app)

            .get(
              `/api/tasks/${tareaId}`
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
          respuesta.body.task._id
        ).toBe(tareaId);


        expect(
          respuesta.body.task.priority
        ).toBe("high");

      }
    );


    // ======================================
    // UPDATE
    // ======================================

    test(
      "Debe actualizar una tarea correctamente",
      async () => {

        const respuesta =
          await request(app)

            .put(
              `/api/tasks/${tareaId}`
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            )

            .send({

              title:
                "Entrega Jest actualizada",

              description:
                "Tarea actualizada mediante Jest y Supertest.",

              completed:
                false,

              priority:
                "medium",

              dueDate:
                "2026-12-10"

            });


        expect(
          respuesta.statusCode
        ).toBe(200);


        expect(
          respuesta.body.success
        ).toBe(true);


        expect(
          respuesta.body.task.title
        ).toBe(
          "Entrega Jest actualizada"
        );


        expect(
          respuesta.body.task.priority
        ).toBe("medium");


        expect(
          respuesta.body.task.dueDate
        ).toBe(
          "2026-12-10T00:00:00.000Z"
        );

      }
    );


    // ======================================
    // PATCH - CAMBIAR ESTADO
    // ======================================

    test(
      "Debe marcar una tarea como completada",
      async () => {

        const respuesta =
          await request(app)

            .patch(
              `/api/tasks/${tareaId}/status`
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
          respuesta.body.task.completed
        ).toBe(true);


        expect(
          respuesta.body.message
        ).toMatch(
          /completada/i
        );

      }
    );


    // ======================================
    // FILTRO POR PRIORIDAD
    // ======================================

    test(
      "Debe filtrar tareas por prioridad",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/tasks?priority=medium"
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
          respuesta.body.filters.priority
        ).toBe("medium");


        respuesta.body.tasks.forEach(
          (tarea) => {

            expect(
              tarea.priority
            ).toBe("medium");

          }
        );

      }
    );


    // ======================================
    // FILTRO POR ESTADO
    // ======================================

    test(
      "Debe filtrar tareas completadas",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/tasks?completed=true"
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
          respuesta.body.filters.completed
        ).toBe("true");


        respuesta.body.tasks.forEach(
          (tarea) => {

            expect(
              tarea.completed
            ).toBe(true);

          }
        );

      }
    );


    // ======================================
    // BUSQUEDA
    // ======================================

    test(
      "Debe buscar tareas por titulo o descripcion",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/tasks?search=Jest"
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
          respuesta.body.filters.search
        ).toBe("Jest");


        expect(
          respuesta.body.total
        ).toBeGreaterThanOrEqual(1);


        const coincidencia =
          respuesta.body.tasks.some(
            (tarea) => {

              const texto =
                `${tarea.title} ${tarea.description}`
                  .toLowerCase();


              return texto.includes(
                "jest"
              );

            }
          );


        expect(
          coincidencia
        ).toBe(true);

      }
    );


    // ======================================
    // CREAR DATOS PARA PAGINACION
    // ======================================

    test(
      "Debe preparar varias tareas para probar paginacion",
      async () => {

        const tareasAdicionales = [

          {
            title:
              "Tarea Jest adicional uno",

            description:
              "Primera tarea adicional.",

            priority:
              "low",

            dueDate:
              "2026-12-12"
          },

          {
            title:
              "Tarea Jest adicional dos",

            description:
              "Segunda tarea adicional.",

            priority:
              "high",

            dueDate:
              "2026-12-15"
          },

          {
            title:
              "Tarea Jest adicional tres",

            description:
              "Tercera tarea adicional.",

            priority:
              "medium",

            dueDate:
              "2026-12-18"
          }

        ];


        for (
          const tarea of
          tareasAdicionales
        ) {

          const respuesta =
            await request(app)

              .post("/api/tasks")

              .set(
                "Authorization",
                `Bearer ${token}`
              )

              .send(tarea);


          expect(
            respuesta.statusCode
          ).toBe(201);

        }


        const total =
          await Task.countDocuments({
            owner: usuarioId
          });


        expect(total).toBe(4);

      }
    );


    // ======================================
    // PAGINACION
    // ======================================

    test(
      "Debe paginar los resultados correctamente",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/tasks?page=1&limit=2"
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
          respuesta.body.count
        ).toBe(2);


        expect(
          respuesta.body.total
        ).toBe(4);


        expect(
          respuesta.body.pagination.page
        ).toBe(1);


        expect(
          respuesta.body.pagination.limit
        ).toBe(2);


        expect(
          respuesta.body.pagination.totalPages
        ).toBe(2);


        expect(
          respuesta.body.pagination.hasPreviousPage
        ).toBe(false);


        expect(
          respuesta.body.pagination.hasNextPage
        ).toBe(true);

      }
    );


    // ======================================
    // PAGINA 2
    // ======================================

    test(
      "Debe consultar la segunda pagina",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/tasks?page=2&limit=2"
            )

            .set(
              "Authorization",
              `Bearer ${token}`
            );


        expect(
          respuesta.statusCode
        ).toBe(200);


        expect(
          respuesta.body.count
        ).toBe(2);


        expect(
          respuesta.body.pagination.page
        ).toBe(2);


        expect(
          respuesta.body.pagination.hasPreviousPage
        ).toBe(true);


        expect(
          respuesta.body.pagination.hasNextPage
        ).toBe(false);

      }
    );


    // ======================================
    // PRIORIDAD INVALIDA
    // ======================================

    test(
      "Debe rechazar una prioridad no permitida",
      async () => {

        const respuesta =
          await request(app)

            .post("/api/tasks")

            .set(
              "Authorization",
              `Bearer ${token}`
            )

            .send({

              title:
                "Tarea con prioridad invalida",

              description:
                "Prueba de validacion.",

              priority:
                "urgent",

              dueDate:
                "2026-12-20"

            });


        expect(
          respuesta.statusCode
        ).toBe(400);


        expect(
          respuesta.body.success
        ).toBe(false);


        expect(
          respuesta.body.message
        ).toMatch(
          /low, medium o high/i
        );

      }
    );


    // ======================================
    // FECHA INVALIDA
    // ======================================

    test(
      "Debe rechazar una fecha de vencimiento invalida",
      async () => {

        const respuesta =
          await request(app)

            .post("/api/tasks")

            .set(
              "Authorization",
              `Bearer ${token}`
            )

            .send({

              title:
                "Tarea con fecha invalida",

              description:
                "Prueba de fecha.",

              priority:
                "medium",

              dueDate:
                "fecha-invalida"

            });


        expect(
          respuesta.statusCode
        ).toBe(400);


        expect(
          respuesta.body.success
        ).toBe(false);


        expect(
          respuesta.body.message
        ).toMatch(
           /fecha de vencimiento no es v[aá]lida/i
        );

      }
    );


    // ======================================
    // FILTRO INVALIDO
    // ======================================

    test(
      "Debe rechazar un filtro completed invalido",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/tasks?completed=quizas"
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
          /true o false/i
        );

      }
    );


    // ======================================
    // PAGINACION INVALIDA
    // ======================================

    test(
      "Debe rechazar un numero de pagina invalido",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/tasks?page=0&limit=5"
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

      }
    );


    // ======================================
    // DELETE
    // ======================================

    test(
      "Debe eliminar una tarea correctamente",
      async () => {

        const respuesta =
          await request(app)

            .delete(
              `/api/tasks/${tareaId}`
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
          respuesta.body.message
        ).toMatch(
          /eliminada correctamente/i
        );


        const tareaEliminada =
          await Task.findById(
            tareaId
          );


        expect(
          tareaEliminada
        ).toBeNull();

      }
    );


    // ======================================
    // TAREA INEXISTENTE
    // ======================================

    test(
      "Debe responder 404 para una tarea inexistente",
      async () => {

        const idInexistente =
          new mongoose.Types.ObjectId();


        const respuesta =
          await request(app)

            .get(
              `/api/tasks/${idInexistente}`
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

      }
    );


  }
);