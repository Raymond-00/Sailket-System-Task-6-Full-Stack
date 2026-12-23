const API_URL = "http://localhost:3000";

const form = document.getElementById("signup-form");
const message = document.getElementById("message");

function showMessage(text, type){
    message.textContent = text;
    message.className = `alert alert-${type}`;
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const body = {
        name: document.getElementById("name").value.trim(),
        age: Number (document.getElementById("age").value),
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value,
    };

    try{
        const res = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers:{"Content-Type": "application/json"},
            body: JSON.stringify(body),
        });
        const data = await res.json();

        if(!res.ok){
            return showMessage(data.error, "danger")
        }

        showMessage("Acount created. Redirecting to login...", 'successful');
        setTimeout(() => {window.location.href = "login.html";}, 1000);
    }
    catch (err){
        showMessage("Cannot reach the server. is it running ?", "danger")
    }
})