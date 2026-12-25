import { $, api, showError } from "./api.js";

let joining = false;

$("auth-toggle").addEventListener("click", () => {
  joining = !joining;
  $("name-row").hidden = $("password-help").hidden = !joining;
  $("password").autocomplete = joining ? "new-password" : "current-password";
  $("auth-title").textContent = $("auth-submit").textContent = joining ? "Create account" : "Log in";
  $("auth-toggle").textContent = joining ? "Already have an account? Log in" : "New here? Create an account";
  showError("auth-error");
  $(joining ? "name" : "email").focus();
});

$("auth-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  showError("auth-error");
  const data = { email: $("email").value, password: $("password").value };
  if (joining) data.name = $("name").value;
  if (!data.email || !data.password) return showError("auth-error", "Enter your email and password.");
  const button = $("auth-submit");
  const label = button.textContent;
  button.disabled = true;
  button.textContent = "Please wait…";
  try {
    await api(joining ? "register" : "login", data);
    location.assign("/dashboard");
  } catch (e) {
    showError("auth-error", e.message);
    button.disabled = false;
    button.textContent = label;
  }
});
