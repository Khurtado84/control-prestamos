import { useState } from "react";
import { supabase } from "../lib/supabase";

function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function login(e) {
    e.preventDefault();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    }
  }

  return (
    <div className="app-shell login-shell">
      <div className="login-content">
        <div className="login-card">
          <h1>Control Préstamos</h1>
          <p>Ingresa tu correo y contraseña.</p>

          <form onSubmit={login}>
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="btn" type="submit">
              Ingresar
            </button>
          </form>

          <small>Ing. Luis Carlos Hurtado Castañeda</small>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-container">
          <p>© {new Date().getFullYear()} ING. Luis Carlos Hurtado</p>
          <p className="footer-sub">Sistema de control de préstamos</p>
        </div>
      </footer>
    </div>
  );
}

export default LoginScreen;
