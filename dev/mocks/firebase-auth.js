const user = { uid: 'demo', email: 'demo@noshstudio.test', displayName: 'Demo' };
// Con `?login` en la dirección se arranca sin sesión, para ver la página de entrada.
const sinSesion = new URLSearchParams(window.location.search).has('login');
const auth = { currentUser: sinSesion ? null : user };
const oyentes = new Set();

function pon(u) {
  auth.currentUser = u;
  for (const cb of oyentes) cb(u);
}

export function getAuth() {
  return auth;
}
export function onAuthStateChanged(_auth, cb) {
  oyentes.add(cb);
  setTimeout(() => cb(auth.currentUser), 0);
  return () => oyentes.delete(cb);
}
export async function signInWithEmailAndPassword() {
  await new Promise((r) => setTimeout(r, 600));
  pon(user);
  return { user };
}
export async function signOut() {
  pon(null);
}
export async function sendPasswordResetEmail() {
  await new Promise((r) => setTimeout(r, 600));
}
export async function updatePassword() {}
export async function updateProfile() {}
