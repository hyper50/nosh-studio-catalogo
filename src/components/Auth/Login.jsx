import { useState } from 'react';
import { Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { colors, fonts } from '../../styles/theme';

// Página de entrada. Es la misma en las tres apps de Nosh (Lista de repasos es el
// modelo): monograma de fondo, logotipo, nombre de la app, correo, contraseña y «Entrar».
// Las medidas son las de esa página; no salen del tema porque no son las del resto de la app.

function mensajeDeEntrada(err) {
  if (err?.code === 'auth/network-request-failed') return 'No se pudo entrar. Comprueba la conexión.';
  if (err?.code === 'auth/too-many-requests') return 'Demasiados intentos. Espera unos minutos.';
  return 'Correo o contraseña incorrectos.';
}

export default function Login() {
  const [modo, setModo] = useState('entrar'); // 'entrar' | 'olvido' | 'enviado'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, resetPassword } = useAuth();

  function cambia(nuevo) {
    setModo(nuevo);
    setError('');
    setPassword('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    if (modo === 'entrar') {
      try {
        await login(email.trim(), password);
      } catch (err) {
        setError(mensajeDeEntrada(err));
      }
    } else {
      try {
        await resetPassword(email.trim());
        setModo('enviado');
      } catch (err) {
        if (err?.code === 'auth/invalid-email') setError('Ese correo no es válido.');
        else if (err?.code === 'auth/network-request-failed') setError('No se pudo enviar. Comprueba la conexión.');
        else if (err?.code === 'auth/too-many-requests') setError('Demasiados intentos. Espera unos minutos.');
        // Un correo sin cuenta se trata igual que uno con cuenta: no se dice quién tiene acceso.
        else setModo('enviado');
      }
    }
    setLoading(false);
  }

  const falta = !email.trim() || (modo === 'entrar' && !password);

  return (
    <main style={styles.pagina}>
      <div aria-hidden="true" style={styles.fondo}>
        <img src="/monograma.svg" alt="" style={styles.monograma} />
      </div>

      <div style={styles.caja}>
        <div style={styles.marca}>
          <img src="/wordmark-tight.svg" alt="Nosh Studio" style={styles.logotipo} />
          <p style={styles.rotulo}>Catálogo</p>
        </div>

        {modo === 'enviado' ? (
          <p style={styles.nota}>
            Si ese correo tiene acceso, recibirá en unos minutos un enlace para elegir una contraseña nueva.
            Mira también en el correo no deseado.
          </p>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            {modo === 'olvido' && (
              <p style={styles.nota}>Escribe tu correo y te enviamos un enlace para elegir una contraseña nueva.</p>
            )}

            <label style={styles.campo}>
              <Mail size={16} strokeWidth={1.5} color={colors.mineral} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Correo"
                aria-label="Correo"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                style={styles.input}
              />
            </label>

            {modo === 'entrar' && (
              <label style={styles.campo}>
                <Lock size={16} strokeWidth={1.5} color={colors.mineral} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña"
                  aria-label="Contraseña"
                  autoComplete="current-password"
                  style={styles.input}
                />
              </label>
            )}

            {error && <p style={styles.error}>{error}</p>}

            <button
              type="submit"
              disabled={loading || falta}
              style={{ ...styles.boton, ...(loading || falta ? styles.botonApagado : null) }}
            >
              {loading && <Loader2 size={15} strokeWidth={1.5} style={styles.gira} />}
              {modo === 'entrar' ? (loading ? 'Entrando…' : 'Entrar') : loading ? 'Enviando…' : 'Enviar enlace'}
            </button>
          </form>
        )}

        <button type="button" onClick={() => cambia(modo === 'entrar' ? 'olvido' : 'entrar')} style={styles.enlace}>
          {modo === 'entrar' ? 'He olvidado la contraseña' : 'Volver a entrar'}
        </button>
      </div>
    </main>
  );
}

const styles = {
  pagina: {
    position: 'relative',
    minHeight: '100dvh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 24px',
    overflow: 'hidden',
    backgroundColor: colors.paper,
    fontFamily: fonts.primary,
  },
  fondo: {
    position: 'fixed',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
    userSelect: 'none',
  },
  monograma: {
    width: '110%',
    maxWidth: 'none',
    opacity: 0.06,
  },
  caja: {
    position: 'relative',
    width: '100%',
    maxWidth: '384px',
  },
  marca: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '40px',
  },
  logotipo: {
    height: '40px',
    width: 'auto',
  },
  rotulo: {
    marginTop: '16px',
    textTransform: 'uppercase',
    letterSpacing: '0.16em',
    fontWeight: 600,
    fontSize: '0.66rem',
    color: colors.taupe,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  nota: {
    fontSize: '13px',
    lineHeight: 1.5,
    color: colors.mineral,
    textAlign: 'center',
  },
  campo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #DDD8CE',
    borderRadius: '14px',
    padding: '10px 14px',
  },
  input: {
    flex: 1,
    minWidth: 0,
    border: 0,
    outline: 0,
    background: 'transparent',
    fontFamily: fonts.primary,
    // 16 px: con menos, el iPhone amplía la página al tocar el campo.
    fontSize: '16px',
    color: colors.text,
  },
  error: {
    fontSize: '12px',
    color: colors.danger,
    textAlign: 'center',
  },
  boton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '14px',
    border: 0,
    borderRadius: '14px',
    backgroundColor: colors.black,
    color: colors.paper,
    fontFamily: fonts.primary,
    fontSize: '14px',
    fontWeight: 500,
    lineHeight: '20px',
    cursor: 'pointer',
  },
  botonApagado: {
    opacity: 0.4,
    cursor: 'not-allowed',
  },
  gira: {
    animation: 'gira 1s linear infinite',
  },
  enlace: {
    display: 'block',
    margin: '20px auto 0',
    border: 0,
    background: 'none',
    fontFamily: fonts.primary,
    fontSize: '12px',
    color: colors.taupe,
    cursor: 'pointer',
  },
};
