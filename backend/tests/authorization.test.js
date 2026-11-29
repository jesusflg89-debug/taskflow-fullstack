// ==========================================
// TASKFLOW
// PRUEBAS DE AUTORIZACION POR ROLES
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

const usuarioRegular = {

  name:
    "Usuario Roles Jest",

  email:
    "roles.user.jest@example.com",

  password:
    "Password123"

};


const usuarioAdmin = {

  name:
    "Administrador Roles Jest",

  email:
    "roles.admin.jest@example.com",

  password:
    "Admin123"

};


let tokenUsuario;
let tokenAdmin;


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


  // ========================================
  // LIMPIAR POSIBLES USUARIOS ANTERIORES
  // ========================================

  await User.deleteMany({

    email: {
      $in: [
        usuarioRegular.email,
        usuarioAdmin.email
      ]
    }

  });


  // ========================================
  // CREAR USUARIO REGULAR
  // ========================================

  const respuestaUsuario =
    await request(app)

      .post("/api/auth/register")

      .send(usuarioRegular);


  if (
    respuestaUsuario.statusCode !== 201
  ) {

    throw new Error(
      `No fue posible crear el usuario regular: ${
        JSON.stringify(
          respuestaUsuario.body
        )
      }`
    );

  }


  tokenUsuario =
    respuestaUsuario.body.token;


  // ========================================
  // CREAR USUARIO PARA ADMIN
  // ========================================

  const respuestaAdmin =
    await request(app)

      .post("/api/auth/register")

      .send(usuarioAdmin);


  if (
    respuestaAdmin.statusCode !== 201
  ) {

    throw new Error(
      `No fue posible crear el administrador: ${
        JSON.stringify(
          respuestaAdmin.body
        )
      }`
    );

  }


  // ========================================
  // ELEVAR CONTROLADAMENTE A ADMIN
  // ========================================

  const admin =
    await User.findOne({

      email:
        usuarioAdmin.email

    });


  if (!admin) {

    throw new Error(
      "No se encontro el usuario administrador de prueba."
    );

  }


  admin.role =
    "admin";


  await admin.save();


  // ========================================
  // LOGIN NUEVO DEL ADMIN
  // ========================================

  /*
    Es necesario iniciar sesion nuevamente
    despues de cambiar el rol para generar
    un JWT actualizado.
  */

  const loginAdmin =
    await request(app)

      .post("/api/auth/login")

      .send({

        email:
          usuarioAdmin.email,

        password:
          usuarioAdmin.password

      });


  if (
    loginAdmin.statusCode !== 200
  ) {

    throw new Error(
      `No fue posible iniciar sesion como administrador: ${
        JSON.stringify(
          loginAdmin.body
        )
      }`
    );

  }


  tokenAdmin =
    loginAdmin.body.token;

});


// ==========================================
// LIMPIEZA FINAL
// ==========================================

afterAll(async () => {

  await User.deleteMany({

    email: {
      $in: [
        usuarioRegular.email,
        usuarioAdmin.email
      ]
    }

  });


  await mongoose.connection.close();

});


// ==========================================
// SUITE DE AUTORIZACION
// ==========================================

describe(
  "Autorizacion por roles de TaskFlow",
  () => {


    // ======================================
    // SIN JWT
    // ======================================

    test(
      "Debe rechazar la ruta administrativa sin JWT",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/admin/users"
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
    // USUARIO REGULAR
    // ======================================

    test(
      "Debe rechazar un usuario regular en una ruta administrativa",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/admin/users"
            )

            .set(
              "Authorization",
              `Bearer ${tokenUsuario}`
            );


        expect(
          respuesta.statusCode
        ).toBe(403);


        expect(
          respuesta.body.success
        ).toBe(false);


        expect(
          respuesta.body.message
        ).toMatch(
          /acceso denegado/i
        );

      }
    );


    // ======================================
    // ADMINISTRADOR
    // ======================================

    test(
      "Debe permitir el acceso administrativo a un admin",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/admin/users"
            )

            .set(
              "Authorization",
              `Bearer ${tokenAdmin}`
            );


        expect(
          respuesta.statusCode
        ).toBe(200);


        expect(
          respuesta.body.success
        ).toBe(true);


        expect(
          Array.isArray(
            respuesta.body.users
          )
        ).toBe(true);


        expect(
          respuesta.body.users.length
        ).toBeGreaterThanOrEqual(2);

      }
    );


    // ======================================
    // COMPROBAR ROLES
    // ======================================

    test(
      "La respuesta administrativa debe incluir usuarios con roles",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/admin/users"
            )

            .set(
              "Authorization",
              `Bearer ${tokenAdmin}`
            );


        expect(
          respuesta.statusCode
        ).toBe(200);


        const usuarioEncontrado =
          respuesta.body.users.find(

            (usuario) =>
              usuario.email ===
              usuarioRegular.email

          );


        const adminEncontrado =
          respuesta.body.users.find(

            (usuario) =>
              usuario.email ===
              usuarioAdmin.email

          );


        expect(
          usuarioEncontrado
        ).toBeDefined();


        expect(
          usuarioEncontrado.role
        ).toBe("user");


        expect(
          adminEncontrado
        ).toBeDefined();


        expect(
          adminEncontrado.role
        ).toBe("admin");

      }
    );


    // ======================================
    // NO EXPONER PASSWORD
    // ======================================

    test(
      "La ruta administrativa no debe exponer contrasenas",
      async () => {

        const respuesta =
          await request(app)

            .get(
              "/api/admin/users"
            )

            .set(
              "Authorization",
              `Bearer ${tokenAdmin}`
            );


        expect(
          respuesta.statusCode
        ).toBe(200);


        respuesta.body.users.forEach(

          (usuario) => {

            expect(
              usuario
            ).not.toHaveProperty(
              "password"
            );

          }

        );

      }
    );


    // ======================================
    // JWT ADMIN CORRESPONDE A ADMIN
    // ======================================

    test(
      "El login administrativo debe devolver role admin",
      async () => {

        const respuesta =
          await request(app)

            .post(
              "/api/auth/login"
            )

            .send({

              email:
                usuarioAdmin.email,

              password:
                usuarioAdmin.password

            });


        expect(
          respuesta.statusCode
        ).toBe(200);


        expect(
          respuesta.body.success
        ).toBe(true);


        expect(
          respuesta.body.user.role
        ).toBe("admin");


        expect(
          respuesta.body
        ).toHaveProperty(
          "token"
        );

      }
    );


  }
);