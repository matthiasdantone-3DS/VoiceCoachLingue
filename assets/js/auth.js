// Account locali di VoiceCoach Lingue.
// La password non viene mai salvata: salviamo solo l'hash bcrypt (che contiene già il salt).
// I dati restano nel browser dell'utente (localStorage), non su un server.

const USERS_KEY = "vc_users_v1";
const SESSION_KEY = "vc_session_v1";
const BCRYPT_COST = 10;

function bcryptLib() {
  const lib = typeof globalThis !== "undefined" ? globalThis.bcrypt : null;
  if (!lib || typeof lib.hash !== "function") {
    throw new Error("Libreria di sicurezza non caricata. Ricarica la pagina.");
  }
  return lib;
}

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function publicUser(u) {
  return { id: u.id, username: u.username, displayName: u.displayName, createdAt: u.createdAt };
}

/** Controlla i dati di registrazione e ritorna un messaggio di errore oppure "". */
export function validateRegistration({ username, displayName, password, confirm }) {
  const u = String(username || "").trim().toLowerCase();
  const name = String(displayName || "").trim();
  if (!/^[a-z0-9_.-]{3,20}$/.test(u)) return "Il nome utente deve avere 3–20 caratteri tra lettere, numeri, punto, trattino o _.";
  if (name.length < 2 || name.length > 30) return "Inserisci un nome (2–30 caratteri).";
  if (String(password || "").length < 8) return "La password deve avere almeno 8 caratteri.";
  if (password !== confirm) return "Le due password non sono uguali.";
  return "";
}

/** Crea un account. Salva solo l'hash bcrypt con salt. */
export async function register(data) {
  const error = validateRegistration(data);
  if (error) throw new Error(error);
  const username = String(data.username).trim().toLowerCase();
  const users = loadUsers();
  if (users.some((u) => u.username === username)) {
    throw new Error("Questo nome utente esiste già su questo dispositivo.");
  }
  const bcrypt = bcryptLib();
  const passHash = await bcrypt.hash(String(data.password), BCRYPT_COST);
  const user = {
    id: "u_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8),
    username,
    displayName: String(data.displayName).trim(),
    passHash,
    createdAt: Date.now(),
  };
  users.push(user);
  saveUsers(users);
  localStorage.setItem(SESSION_KEY, user.id);
  return publicUser(user);
}

/** Accede con nome utente e password. */
export async function login({ username, password }) {
  const uname = String(username || "").trim().toLowerCase();
  const users = loadUsers();
  const user = users.find((u) => u.username === uname);
  const genericError = "Nome utente o password non corretti.";
  if (!user) throw new Error(genericError);
  const bcrypt = bcryptLib();
  const ok = await bcrypt.compare(String(password || ""), user.passHash);
  if (!ok) throw new Error(genericError);
  localStorage.setItem(SESSION_KEY, user.id);
  return publicUser(user);
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

/** Utente collegato, oppure null se si usa come ospite. */
export function getCurrentUser() {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  const user = loadUsers().find((u) => u.id === id);
  return user ? publicUser(user) : null;
}
