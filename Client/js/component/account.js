
const API_URL = "http://localhost:3000";

const accountBtn = document.getElementById("accountBtn");
const accountDropdown = document.getElementById("accountDropdown");

const loggedOutOptions = document.getElementById("loggedOutOptions");
const loggedInOptions = document.getElementById("loggedInOptions");

const accountAvatar = document.getElementById("accountAvatar");
const navLogoutBtn = document.getElementById("navLogoutBtn");

const token = localStorage.getItem("token");


// Check login status
async function checkLogin() {
    if (!token) {
        loggedOutOptions.hidden = false;
        loggedInOptions.hidden = true;
        return;
    }

    try {
        const res = await fetch(`${API_URL}/me`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!res.ok) {
            localStorage.removeItem("token");
            loggedOutOptions.hidden = false;
            loggedInOptions.hidden = true;
            return;
        }

        const user = await res.json();

        loggedOutOptions.hidden = true;
        loggedInOptions.hidden = false;

        // Display user's initial
        const names = user.name.trim().split(/\s+/);
        accountAvatar.textContent = names
            .map(name => name[0])
            .join('')
            .substring(0, 2)
            .toUpperCase();

    } catch (err) {
        console.error("Could not verify login status:", err);
        loggedOutOptions.hidden = false;
        loggedInOptions.hidden = true;
    }
}


// Toggle dropdown
accountBtn.addEventListener("click", () => {
    const isOpen = !accountDropdown.hidden;

    accountDropdown.hidden = isOpen;
    accountBtn.setAttribute("aria-expanded", String(!isOpen));
});


// Close dropdown when clicking outside
document.addEventListener("click", (e) => {
    if (!e.target.closest("#accountMenu")) {
        accountDropdown.hidden = true;
        accountBtn.setAttribute("aria-expanded", "false");
    }
});


// Close dropdown with Escape
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        accountDropdown.hidden = true;
        accountBtn.setAttribute("aria-expanded", "false");
        accountBtn.focus();
    }
});


// Log out
navLogoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "index.html";
});


checkLogin();
