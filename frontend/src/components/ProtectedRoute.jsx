import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { MyContext } from "../MyContext.jsx";

function ProtectedRoute({ children }) {
    const { token } = useContext(MyContext);

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;
