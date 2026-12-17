function toggleSidebar() {
    document.getElementById("profileSidebar").classList.toggle("open");
}

// Auto-hide alerts after 4 seconds
document.addEventListener("DOMContentLoaded", () => {
    const alertContainer = document.querySelector(".alert-container");

    if (alertContainer) {
        setTimeout(() => {
            alertContainer.style.opacity = "0";
            alertContainer.style.transition = "opacity 0.5s ease";

            setTimeout(() => {
                alertContainer.remove();
            }, 500);
        }, 4000);
    }
}); // ✅ THIS WAS MISSING


function toggleChatbot() {
    const chat = document.getElementById("chatbotWindow");
    chat.style.display = chat.style.display === "flex" ? "none" : "flex";
}

async function sendMessage() {
    const input = document.getElementById("chatInput");
    const msg = input.value.trim();
    if (!msg) return;

    appendChatLine(msg, "user");
    input.value = "";

    // Use career guidance AI endpoint (core.openai_ai_chat)
    const res = await fetch("/api/ai-chat/", {
        method: "POST",
        headers: {
            "X-CSRFToken": document.querySelector('[name="csrfmiddlewaretoken"]')?.value || '',
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: msg })
    });

    const data = await res.json();
    if (data.reply) appendChatLine(data.reply, "bot");
    else appendChatLine("AI service unavailable", "bot");
}

function startAIChat() {
    document.querySelector(".ai-points").style.display = "none";
    document.querySelector(".ai-start-btn").style.display = "none";
    document.getElementById("chatInput").focus();
}

function openAIBotPage() {
    // Open the career guidance AI chat page (not the mock interview)
    window.location.href = "/ai-chat/";
}

function appendChatLine(message, role) {
    const line = document.createElement("p");
    line.className = role;
    line.textContent = message;
    document.getElementById("chatMessages").appendChild(line);
}
