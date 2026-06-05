import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

/** Kobler til Supabase */
const supabase = createClient(
  "https://qubulibkvhfhvxrjfivy.supabase.co",
  "sb_publishable_YvaHROyn5lwjC_-BSgIOPg_v9MQo1Qe"
);

const panel = document.getElementById("authPanel");
const openBtn = document.getElementById("loginBtn");
const closeBtn = document.getElementById("authCloseBtn");

const userBadge = document.getElementById("navbarUser");
const loggedOut = document.getElementById("authLoggedOut");
const loggedIn = document.getElementById("authLoggedIn");
const whoami = document.getElementById("whoami");
const roleBadge = document.getElementById("roleBadge");

const tabButtons = document.querySelectorAll("[data-tab]");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginMsg = document.getElementById("loginMsg");
const signupMsg = document.getElementById("signupMsg");

function openPanel() {
  panel.classList.add("open");
  panel.setAttribute("aria-hidden", "false");
}

function closePanel() {
  panel.classList.remove("open");
  panel.setAttribute("aria-hidden", "true");
}

if (openBtn) {
  openBtn.addEventListener("click", openPanel);
}

if (closeBtn) {
  closeBtn.addEventListener("click", closePanel);
}

/* Bytt mellom login og signup */

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const tab = btn.dataset.tab;

    loginForm.style.display = tab === "login" ? "" : "none";
    signupForm.style.display = tab === "signup" ? "" : "none";
  });
});

/* Oppdater UI */

async function refreshAuthUI() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    loggedOut.style.display = "";
    loggedIn.style.display = "none";

    if (userBadge) userBadge.textContent = "";
    whoami.textContent = "";
    roleBadge.textContent = "";

    return;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_blocked")
    .eq("id", user.id)
    .maybeSingle();

  const role = profile?.role ?? "student";
  const blockedText = profile?.is_blocked
    ? ""
    : "";

  loggedOut.style.display = "none";
  loggedIn.style.display = "";

  whoami.textContent = `Innlogget som ${user.email}`;
  roleBadge.textContent = `Rolle: ${role}${blockedText}`;

  if (userBadge) {
    userBadge.textContent =
      role === "admin" ? "Admin" : "Innlogget";
  }
}

/* Login */

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  loginMsg.textContent = "Logger inn...";

  const email = document.getElementById("loginEmail").value.trim();
  const pass = document.getElementById("loginPass").value;

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: pass,
  });

  loginMsg.textContent = error
    ? `Feil: ${error.message}`
    : "Innlogget ✅";

  if (!error) {
    refreshAuthUI();
    setTimeout(closePanel, 400);
  }
});

/* Registrering */

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  signupMsg.textContent = "Oppretter...";

  const name = document.getElementById("signupName").value.trim();

  const classField = document.getElementById("signupClass");
  const className = classField ? classField.value.trim() : "";

  const email = document
    .getElementById("signupEmail")
    .value.trim()
    .toLowerCase();

  const pass = document.getElementById("signupPass").value;

  const { error } = await supabase.auth.signUp({
    email,
    password: pass,
    options: {
      data: {
        display_name: name,
        class: className,
      },
    },
  });

  signupMsg.textContent = error
    ? `Feil: ${error.message}`
    : "Konto opprettet. Sjekk e-posten din for bekreftelse.";
});

/* Logout */

document.getElementById("logoutBtn")?.addEventListener("click", async () => {
  await supabase.auth.signOut();
});

/* Lytt etter auth-endringer */

supabase.auth.onAuthStateChange(() => {
  refreshAuthUI();
});

refreshAuthUI();