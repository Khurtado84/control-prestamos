import logo from "../assets/logo.png.jpeg";
import { supabase } from "../lib/supabase";

function Header() {
  return (
    <header className="header">
      <div>
        <h1>Control Préstamos</h1>
        <p className="header-subtitle">Gestión de cartera</p>
      </div>

      <div className="header-actions">
        <div className="creator-box">
          <img
            src={logo}
            alt="logo"
            className="logo-header"
          />
        </div>

        <button className="btn small" onClick={() => supabase.auth.signOut()}>
          Salir
        </button>
      </div>
    </header>
  );
}

export default Header;
