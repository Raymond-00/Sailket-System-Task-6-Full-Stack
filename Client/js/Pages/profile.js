
const API_URL = "http://localhost:3000";
const token = localStorage.getItem("token");

const form = document.getElementById("profile-form");
const message = document.getElementById("message");

const fields = document.getElementById("fields");
const viewActions = document.getElementById("view-actions");
const editActions = document.getElementById("edit-actions");

const favoritesList = document.getElementById("favorites-list");
const favoritesMessage = document.getElementById("favorites-message");

let currentUser = null;


// Favourite item information
const menuItems = {
    "cafe-latte": {
        name: "Café Latte",
        category: "Coffee"
    },
    "cafe-mocha": {
        name: "Café Mocha",
        category: "Coffee"
    },
    "iced-coffee": {
        name: "Iced Coffee",
        category: "Coffee"
    },
    "house-blend": {
        name: "House Blend",
        category: "Coffee"
    },
    "katsu-sandwich": {
        name: "Katsu Sandwich",
        category: "Sandwich"
    },
    "egg-sandwich": {
        name: "Egg Sandwich",
        category: "Sandwich"
    },
    "ham-cheese": {
        name: "Ham & Cheese",
        category: "Sandwich"
    },
    "bombay-sandwich": {
        name: "Bombay Sandwich",
        category: "Sandwich"
    },
    "chocolate-cake": {
        name: "Chocolate Cake",
        category: "Cake"
    },
    "classic-vanilla-cake": {
        name: "Classic Vanilla Cake",
        category: "Cake"
    },
    "strawberry-shortcake": {
        name: "Strawberry Shortcake",
        category: "Cake"
    },
    "matcha-layer-cake": {
        name: "Matcha Layer Cake",
        category: "Cake"
    }
};


// Profile functions

function fillForm(user) {
    document.getElementById("name").value = user.name;
    document.getElementById("email").value = user.email;
    document.getElementById("age").value = user.age;
}


function setEditing(on) {
    fields.disabled = !on;

    viewActions.classList.toggle("d-none", on);
    editActions.classList.toggle("d-none", !on);
}


document.getElementById("edit-btn").addEventListener("click", () => {
    setEditing(true);
});


document.getElementById("cancel-btn").addEventListener("click", () => {
    fillForm(currentUser);
    setEditing(false);
});


function showMessage(text, type) {
    message.textContent = text;
    message.className = `alert alert-${type}`;
}


function leave(page) {
    localStorage.removeItem("token");
    window.location.href = page;
}


async function api(path, options = {}) {
    const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...options.headers
        }
    });

    if (res.status === 401) {
        leave("login.html");
        throw new Error("Not authorised");
    }

    return res;
}


// Load profile

async function loadProfile() {
    try {
        const res = await api("/me");

        if (!res.ok) {
            throw new Error("Could not load profile");
        }

        const user = await res.json();

        currentUser = user;

        fillForm(user);

        document.getElementById("greeting").textContent =
            `Hello, ${user.name}`;

    } catch (err) {
        showMessage("Could not load your profile.", "danger");
    }
}


// Update profile

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const body = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        age: document.getElementById("age").value
    };

    try {
        const res = await api("/me", {
            method: "PUT",
            body: JSON.stringify(body)
        });

        const data = await res.json();

        if (!res.ok) {
            return showMessage(data.error, "danger");
        }

        currentUser = data;

        fillForm(data);

        document.getElementById("greeting").textContent =
            `Hello, ${data.name}`;

        showMessage("Profile updated successfully.", "success");

        setEditing(false);

    } catch (err) {
        showMessage("Couldn't save changes.", "danger");
    }
});


// Delete account

document.getElementById("delete-btn").addEventListener("click", async () => {

    if (!confirm("Delete your account? This cannot be undone.")) return;

    try {
        const res = await api("/me", {
            method: "DELETE"
        });

        if (res.status === 204) {
            leave("signup.html");
        } else {
            showMessage("Could not delete your account.", "danger");
        }

    } catch (err) {
        showMessage("Could not delete your account.", "danger");
    }
});


// Load favourites

async function loadFavorites() {

    favoritesMessage.textContent = "Loading favourites...";

    try {
        const res = await api("/favorites");

        if (!res.ok) {
            throw new Error("Could not load favourites");
        }

        const favorites = await res.json();

        favoritesList.replaceChildren();

        if (favorites.length === 0) {
            favoritesMessage.textContent =
                "You haven't added any favourites yet.";

            return;
        }

        favoritesMessage.textContent =
            `${favorites.length} saved item(s)`;

        favorites.forEach(favorite => {

            const item = menuItems[favorite.item_key];

            if (!item) return;

            const card = document.createElement("div");

            card.className =
                "d-flex justify-content-between align-items-center gap-2 p-3 mb-2 rounded";

            card.style.background = "rgba(255,255,255,0.05)";

            const details = document.createElement("div");

            const name = document.createElement("h3");

            name.className = "h6 mb-1";
            name.textContent = item.name;

            const category = document.createElement("small");

            category.className = "text-secondary";
            category.textContent = item.category;

            details.append(name, category);

            const removeBtn = document.createElement("button");

            removeBtn.type = "button";
            removeBtn.className = "btn btn-sm btn-outline-danger";
            removeBtn.textContent = "Remove";

            removeBtn.addEventListener("click", () => {
                removeFavorite(favorite.id, removeBtn);
            });

            card.append(details, removeBtn);

            favoritesList.appendChild(card);
        });

    } catch (err) {
        console.error("Could not load favourites:", err);

        favoritesMessage.textContent =
            "Could not load your favourites. Please try again.";
    }
}


// Remove favourite

async function removeFavorite(id, button) {

    button.disabled = true;
    button.textContent = "Removing...";

    try {
        const res = await api(`/favorites/${id}`, {
            method: "DELETE"
        });

        if (!res.ok) {
            throw new Error("Could not remove favourite");
        }

        await loadFavorites();

    } catch (err) {
        console.error(err);

        button.disabled = false;
        button.textContent = "Remove";

        alert("Could not remove this favourite. Please try again.");
    }
}


// Log out

document.getElementById("logout-btn").addEventListener("click", () => {
    leave("login.html");
});


// Start

if (!token) {
    window.location.href = "login.html";
} else {
    loadProfile();
    loadFavorites();
}
