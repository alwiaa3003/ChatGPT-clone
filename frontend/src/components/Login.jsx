import "./Auth.css";
import { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth, googleProvider } from "../firebase.js";
import { MyContext } from "../MyContext.jsx";
import { API_BASE_URL } from "../utils/apiConfig.js";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";

function Login() {
    const { setUser, setToken } = useContext(MyContext);
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Failed to log in");
                return;
            }

            setToken(data.token);
            setUser(data.user);
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            navigate("/");
        } catch (err) {
            console.log(err);
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setError("");
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const credential = GoogleAuthProvider.credentialFromResult(result);
            const idToken = credential.idToken;

            const response = await fetch(`${API_BASE_URL}/api/auth/google`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idToken })
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Google sign-in failed");
                return;
            }

            setToken(data.token);
            setUser(data.user);
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            navigate("/");
        } catch (err) {
            console.log(err);
            setError("Google sign-in failed. Please try again.");
        }
    };

    return (
        <div className="authWrapper">
            <div className="authCard">
                <h1>Welcome back</h1>
                <p className="authSubtitle">Log in to continue to ChatGPT Clone</p>

                <form className="authForm" onSubmit={handleLogin}>
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    {error && <p className="authError">{error}</p>}
                    <button className="authSubmit" type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Log in"}
                    </button>
                </form>

                {auth && <div className="authDivider">OR</div>}

                {auth && (
                    <button className="googleBtn" onClick={handleGoogleLogin} type="button">
                        <i className="fa-brands fa-google"></i> Continue with Google
                    </button>
                )}

                <p className="authFooter">
                    Don't have an account? <Link to="/signup">Sign up</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;
