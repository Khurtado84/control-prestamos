import { useState } from 'react';
import { supabase } from '../lib/supabase';
export default function SettingsPanel({session}) {
 const [password,setPassword]=useState('');
 const [confirmation,setConfirmation]=useState('');
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 async function change(e){
  e.preventDefault();
  if(password.length<12 || password!==confirmation){setMessage('Usa al menos 12 caracteres y confirma la contraseña.');return;}
  setBusy(true);
  try {const {error}=await supabase.auth.updateUser({password}); if(error) throw error; setPassword('');setConfirmation('');setMessage('Contraseña actualizada.');} catch(e){setMessage(e.message);} finally{setBusy(false);}
 }
 return <section className="card"><h2>Configuración</h2><p>Cuenta: {session.user.email}</p><form onSubmit={change} className="form-grid single-gap"><label>Nueva contraseña<input type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label><label>Confirmar contraseña<input type="password" autoComplete="new-password" value={confirmation} onChange={e=>setConfirmation(e.target.value)} required /></label><button className="btn" disabled={busy}>Cambiar contraseña</button></form><p role="status">{message}</p><button className="btn" onClick={async()=>{const {error}=await supabase.auth.signOut();if(error)setMessage(error.message);}}>Cerrar sesión</button></section>;
}
