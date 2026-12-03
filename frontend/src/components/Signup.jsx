import "./Auth.css";
import { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth, googleProvider } from "../firebase.js";
import { MyContext } from "../MyContext.jsx";
import { API_BASE_URL } from "../utils/apiConfig.js";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";

function Signup() {
    const { setUser, setToken } = useContext(MyContext);
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSignup = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            });
            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Failed to sign up");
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

    const handleGoogleSignup = async () => {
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
                <h1>Create your account</h1>
                <p className="authSubtitle">Sign up to start chatting with ChatGPT</p>

                <form className="authForm" onSubmit={handleSignup}>
                    <input
                        type="text"
                        placeholder="Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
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
                        minLength={6}
                    />
                    {error && <p className="authError">{error}</p>}
                    <button className="authSubmit" type="submit" disabled={loading}>
                        {loading ? "Creating account..." : "Sign up"}
                    </button>
                </form>

                {auth && <div className="authDivider">OR</div>}

                {auth && (
                    <button className="googleBtn" onClick={handleGoogleSignup} type="button">
                        <i className="fa-brands fa-google"></i> Continue with Google
                    </button>
                )}

                <p className="authFooter">
                    Already have an account? <Link to="/login">Log in</Link>
                </p>
            </div>
        </div>
    );
}

export default Signup;
