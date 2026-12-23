const API_URL = "http://localhost:3000";

const form = document.getElementById("login-form");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const body = {
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value,
    };

    try{
        const res = await fetch(`${API_URL}/login`,{
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(body),
        });
        const data = await res.json();

        if (!res.ok){
            message.textContent = data.error;
            message.className = "alert alert-danger";
            return;
        }

        localStorage.setItem("token", data.token);
        window.location.href = "index.html";
    }
    catch (err){
        message.textContent = "Cannot reach the server. Is it running ?";
        message.className = "alert alert-danger"
    }
})