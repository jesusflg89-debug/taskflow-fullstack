// ==========================================
// TASKFLOW
// PRUEBAS DE AUTENTICACION
// JEST + SUPERTEST
// ==========================================

const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../server");
const User = require("../models/User");


// ==========================================
// TIMEOUT
// ==========================================

jest.setTimeout(15000);


// ==========================================
// DATOS DE PRUEBA
// ==========================================

const usuarioPrueba = {
  name: "Usuario Jest TaskFlow",
  email: "jest.taskflow@example.com",
  password: "Password123"
};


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


  // Eliminar una posible cuenta
  // de prueba anterior.

  await User.deleteOne({
    email: usuarioPrueba.email
  });

});


// ==========================================
// LIMPIEZA FINAL
// ==========================================

afterAll(async () => {

  await User.deleteOne({
    email: usuarioPrueba.email
  });


  await mongoose.connection.close();

});


// ==========================================
// SUITE DE AUTENTICACION
// ==========================================

describe(
  "Autenticacion de TaskFlow",
  () => {


    // ======================================
    // REGISTRO CORRECTO
    // ======================================

    test(
      "Debe registrar un usuario correctamente",
      async () => {

        const respuesta =
          await request(app)

            .post("/api/auth/register")

            .send(usuarioPrueba);


        expect(
          respuesta.statusCode
        ).toBe(201);


        expect(
          respuesta.body.success
        ).toBe(true);


        expect(
          respuesta.body
        ).toHaveProperty("token");


        expect(
          respuesta.body.user.email
        ).toBe(
          usuarioPrueba.email
        );

      }
    );


    // ======================================
    // ROL PREDETERMINADO
    // ======================================

    test(
      "Debe asignar automaticamente el rol user",
      async () => {

        const usuario =
          await User.findOne({
            email: usuarioPrueba.email
          });


        expect(
          usuario
        ).not.toBeNull();


        expect(
          usuario.role
        ).toBe("user");

      }
    );


    // ======================================
    // CAMPOS FALTANTES
    // ======================================

    test(
      "Debe rechazar un registro con campos faltantes",
      async () => {

        const respuesta =
          await request(app)

            .post("/api/auth/register")

            .send({
              email:
                "incompleto.taskflow@example.com"
            });


        expect(
          respuesta.statusCode
        ).toBe(400);


        expect(
          respuesta.body.success
        ).toBe(false);

      }
    );


    // ======================================
    // CORREO DUPLICADO
    // ======================================

    test(
      "Debe rechazar un correo duplicado",
      async () => {

        const respuesta =
          await request(app)

            .post("/api/auth/register")

            .send(usuarioPrueba);


        expect(
          respuesta.statusCode
        ).toBe(400);


        expect(
          respuesta.body.success
        ).toBe(false);


        expect(
          respuesta.body.message
        ).toMatch(
          /ya existe/i
        );

      }
    );


    // ======================================
    // LOGIN CORRECTO
    // ======================================

    test(
      "Debe iniciar sesion correctamente",
      async () => {

        const respuesta =
          await request(app)

            .post("/api/auth/login")

            .send({

              email:
                usuarioPrueba.email,

              password:
                usuarioPrueba.password

            });


        expect(
          respuesta.statusCode
        ).toBe(200);


        expect(
          respuesta.body.success
        ).toBe(true);


        expect(
          respuesta.body
        ).toHaveProperty("token");


        expect(
          respuesta.body.user.email
        ).toBe(
          usuarioPrueba.email
        );


        expect(
          respuesta.body.user.role
        ).toBe("user");

      }
    );


    // ======================================
    // CONTRASENA INCORRECTA
    // ======================================

    test(
      "Debe rechazar una contrasena incorrecta",
      async () => {

        const respuesta =
          await request(app)

            .post("/api/auth/login")

            .send({

              email:
                usuarioPrueba.email,

              password:
                "PasswordIncorrecto"

            });


        expect(
          respuesta.statusCode
        ).toBe(401);


        expect(
          respuesta.body.success
        ).toBe(false);

      }
    );


    // ======================================
    // USUARIO INEXISTENTE
    // ======================================

    test(
      "Debe rechazar el login de un usuario inexistente",
      async () => {

        const respuesta =
          await request(app)

            .post("/api/auth/login")

            .send({

              email:
                "noexiste.taskflow@example.com",

              password:
                "Password123"

            });


        expect(
          respuesta.statusCode
        ).toBe(401);


        expect(
          respuesta.body.success
        ).toBe(false);

      }
    );


    // ======================================
    // RUTA PROTEGIDA SIN JWT
    // ======================================

    test(
      "Debe rechazar el acceso a tareas sin JWT",
      async () => {

        const respuesta =
          await request(app)

            .get("/api/tasks");


        expect(
          respuesta.statusCode
        ).toBe(401);


        expect(
          respuesta.body.success
        ).toBe(false);

      }
    );


  }
);