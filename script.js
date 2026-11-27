/*
  SETUP:
  1) Create a Supabase project.
  2) Paste your Project URL and anon/publishable key below.
  3) Run the SQL from setup.sql in Supabase SQL Editor.
  4) Create your admin user in Supabase Authentication.
  5) Give that user app_metadata.role = "admin" using the Supabase dashboard.
*/
const SUPABASE_URL = "PASTE_YOUR_SUPABASE_PROJECT_URL_HERE";
const SUPABASE_ANON_KEY = "PASTE_YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY_HERE";

const configured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");

const client = configured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const form = document.getElementById("confession-form");
const messageInput = document.getElementById("confession");
const counter = document.getElementById("counter");
const submitStatus = document.getElementById("submit-status");
const feed = document.getElementById("feed");
const adminPanel = document.getElementById("admin-panel");
const loginForm = document.getElementById("login-form");
const moderation = document.getElementById("moderation");
const adminFeed = document.getElementById("admin-feed");
const loginStatus = document.getElementById("login-status");

messageInput.addEventListener("input", () => {
  counter.textContent = `${messageInput.value.length} / 500`;
});

function showSetupMessage() {
  feed.innerHTML = '<div class="empty-state">Website setup is not finished yet. Add your Supabase project details in script.js.</div>';
}
function safeDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}
function makePublicCard(item) {
  const article = document.createElement("article");
  article.className = "confession-card";
  const meta = document.createElement("div");
  meta.className = "card-meta";
  const label = document.createElement("span");
  label.textContent = "ANONYMOUS CONFESSION";
  const date = document.createElement("time");
  date.textContent = safeDate(item.created_at);
  meta.append(label, date);
  const p = document.createElement("p");
  p.className = "card-message";
  p.textContent = item.message;
  article.append(meta, p);
  return article;
}
async function loadPublicConfessions() {
  if (!client) return showSetupMessage();
  const { data, error } = await client.from("confessions")
    .select("id, message, created_at")
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    feed.innerHTML = '<div class="empty-state">Could not load confessions. Please try again later.</div>';
    console.error(error);
    return;
  }
  feed.replaceChildren();
  if (!data.length) {
    feed.innerHTML = '<div class="empty-state">No confessions yet. Be the first to share something kind.</div>';
    return;
  }
  data.forEach(item => feed.appendChild(makePublicCard(item)));
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  const message = messageInput.value.trim();
  if (!message) return;
  if (!client) {
    submitStatus.textContent = "The website admin still needs to finish setup.";
    return;
  }
  const button = document.getElementById("submit-button");
  button.disabled = true;
  submitStatus.textContent = "Sending...";
  const { error } = await client.from("confessions").insert({ message });
  button.disabled = false;
  if (error) {
    submitStatus.textContent = "Sorry, your confession could not be sent. Please try again.";
    console.error(error);
    return;
  }
  messageInput.value = "";
  counter.textContent = "0 / 500";
  submitStatus.textContent = "Submitted! It will appear if an admin approves it.";
});

document.getElementById("admin-open").addEventListener("click", () => {
  adminPanel.classList.remove("hidden");
  adminPanel.scrollIntoView({ behavior: "smooth", block: "start" });
});
document.getElementById("admin-close").addEventListener("click", () => adminPanel.classList.add("hidden"));

async function loadAdminConfessions() {
  const { data, error } = await client.from("confessions")
    .select("id, message, created_at, approved")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    adminFeed.textContent = "Could not load submissions. Check that this account has admin access.";
    console.error(error);
    return;
  }
  adminFeed.replaceChildren();
  if (!data.length) {
    adminFeed.innerHTML = '<div class="empty-state">No submissions yet.</div>';
    return;
  }
  data.forEach(item => {
    const card = document.createElement("article");
    card.className = "admin-card";
    const meta = document.createElement("div");
    meta.className = "card-meta";
    const state = document.createElement("span");
    state.textContent = item.approved ? "APPROVED" : "WAITING FOR REVIEW";
    const date = document.createElement("time");
    date.textContent = safeDate(item.created_at);
    meta.append(state, date);
    const p = document.createElement("p");
    p.className = "card-message";
    p.textContent = item.message;
    const actions = document.createElement("div");
    actions.className = "admin-actions";
    const approve = document.createElement("button");
    approve.textContent = item.approved ? "UNPUBLISH" : "APPROVE";
    approve.addEventListener("click", () => updateApproval(item.id, !item.approved));
    const remove = document.createElement("button");
    remove.textContent = "DELETE";
    remove.addEventListener("click", () => deleteConfession(item.id));
    actions.append(approve, remove);
    card.append(meta, p, actions);
    adminFeed.append(card);
  });
}
async function updateApproval(id, approved) {
  const { error } = await client.from("confessions").update({ approved }).eq("id", id);
  if (error) alert("Could not update this confession. Check admin permissions.");
  else { await loadAdminConfessions(); await loadPublicConfessions(); }
}
async function deleteConfession(id) {
  if (!confirm("Delete this confession permanently?")) return;
  const { error } = await client.from("confessions").delete().eq("id", id);
  if (error) alert("Could not delete this confession. Check admin permissions.");
  else { await loadAdminConfessions(); await loadPublicConfessions(); }
}
loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!client) {
    loginStatus.textContent = "Admin setup is not finished yet.";
    return;
  }
  loginStatus.textContent = "Signing in...";
  const email = document.getElementById("admin-email").value;
  const password = document.getElementById("admin-password").value;
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    loginStatus.textContent = "Sign-in failed. Check your email and password.";
    return;
  }
  await checkAdminSession();
});
async function checkAdminSession() {
  if (!client) return;
  const { data: { session } } = await client.auth.getSession();
  const isAdmin = session?.user?.app_metadata?.role === "admin";
  loginForm.classList.toggle("hidden", !!isAdmin);
  moderation.classList.toggle("hidden", !isAdmin);
  if (isAdmin) await loadAdminConfessions();
}
document.getElementById("logout-button").addEventListener("click", async () => {
  await client.auth.signOut();
  moderation.classList.add("hidden");
  loginForm.classList.remove("hidden");
  loginStatus.textContent = "Signed out.";
});

if (client) {
  loadPublicConfessions();
  checkAdminSession();
  // Refresh public wall periodically while the page is open.
  setInterval(loadPublicConfessions, 30000);
} else {
  showSetupMessage();
}
