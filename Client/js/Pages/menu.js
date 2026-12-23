
const MENU_API_URL = "http://localhost:3000";

const favoriteButtons = document.querySelectorAll(".favorite-btn");

const menuToken = localStorage.getItem("menuToken");

// Load the user's existing favourites
async function loadFavorites() {
    if (!menuToken) return;

    try {
        const res = await fetch(`${MENU_API_URL}/favorites`, {
            headers: {
                Authorization: `Bearer ${menuToken}`
            }
        });

        if (!res.ok) {
            if (res.status === 401) {
                localStorage.removeItem("menuToken");
            }
            return;
        }

        const favorites = await res.json();

        favoriteButtons.forEach(button => {
            const item = button.closest(".menu-item");
            const itemKey = item.dataset.itemKey;

            const saved = favorites.find(fav => fav.item_key === itemKey);

            if (saved) {
                button.dataset.favoriteId = saved.id;
                button.classList.add("active");
                button.textContent = "♥";
                button.setAttribute("aria-pressed", "true");
                button.setAttribute(
                    "aria-label",
                    `Remove ${itemKey} from favourites`
                );
            }
        });
    }
    catch (err) {
        console.error("Could not load favourites:", err);
    }
}


// Add or remove a favourite
async function toggleFavorite(button) {
    if (!menuToken) {
        window.location.href = "login.html";
        return;
    }

    const item = button.closest(".menu-item");
    const itemKey = item.dataset.itemKey;

    button.disabled = true;

    try {
        // Remove an existing favourite
        if (button.dataset.favoriteId) {
            const favoriteId = button.dataset.favoriteId;

            const res = await fetch(
                `${MENU_API_URL}/favorites/${favoriteId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${menuToken}`
                    }
                }
            );

            if (!res.ok) {
                throw new Error("Could not remove favourite");
            }

            delete button.dataset.favoriteId;
            button.classList.remove("active");
            button.textContent = "♡";
            button.setAttribute("aria-pressed", "false");
            button.setAttribute(
                "aria-label",
                `Add ${itemKey} to favourites`
            );
        }

        // Add a new favourite
        else {
            const res = await fetch(`${MENU_API_URL}/favorites`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${menuToken}`
                },
                body: JSON.stringify({
                    item_key: itemKey
                })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Could not save favourite");
            }

            button.dataset.favoriteId = data.id;
            button.classList.add("active");
            button.textContent = "♥";
            button.setAttribute("aria-pressed", "true");
            button.setAttribute(
                "aria-label",
                `Remove ${itemKey} from favourites`
            );
        }
    }
    catch (err) {
        console.error(err);
        alert(err.message);
    }
    finally {
        button.disabled = false;
    }
}


// Attach click events
favoriteButtons.forEach(button => {
    button.addEventListener("click", () => {
        toggleFavorite(button);
    });
});

loadFavorites();
