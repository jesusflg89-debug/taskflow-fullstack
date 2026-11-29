import {
  Navigate
} from "react-router-dom";


function AdminRoute({
  children
}) {

  const token =
    localStorage.getItem(
      "taskflowToken"
    );


  const usuarioGuardado =
    localStorage.getItem(
      "taskflowUser"
    );


  if (
    !token ||
    !usuarioGuardado
  ) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );

  }


  try {

    const usuario =
      JSON.parse(
        usuarioGuardado
      );


    if (
      usuario.role !== "admin"
    ) {

      return (
        <Navigate
          to="/dashboard"
          replace
        />
      );

    }

  } catch {

    localStorage.removeItem(
      "taskflowToken"
    );

    localStorage.removeItem(
      "taskflowUser"
    );


    return (
      <Navigate
        to="/login"
        replace
      />
    );

  }


  return children;

}


export default AdminRoute;