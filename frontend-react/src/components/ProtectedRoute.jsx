import {
  Navigate
} from "react-router-dom";


function ProtectedRoute({
  children
}) {

  const token =
    localStorage.getItem(
      "taskflowToken"
    );


  const usuario =
    localStorage.getItem(
      "taskflowUser"
    );


  if (
    !token ||
    !usuario
  ) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );

  }


  return children;

}


export default ProtectedRoute;