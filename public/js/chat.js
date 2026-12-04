
import { createAiChat } from "@nlux/core";
import "@nlux/themes/nova.css";

// ----------------------------------
// CONVERSATION SESSION
// ----------------------------------

const threadId = crypto.randomUUID();


// ----------------------------------
// NODE.JS API ADAPTER
// ----------------------------------

const adapter = {

    async batchText(message, extras) {

        const response = await fetch("/api/chat", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message,
                thread_id: threadId
            })
        });

        if (!response.ok) {
            throw new Error("Chat request failed");
        }

        const data = await response.json();

        return data.answer;
    }
};


// ----------------------------------
// NLUX CHAT INTERFACE
// ----------------------------------

const aiChat = createAiChat()
    .withAdapter(adapter)

    .withConversationOptions({
        layout: "bubbles",
        autoScroll: true,
        historyPayloadSize: "max"
    })

    .withDisplayOptions({
        colorScheme: "light",
        height: "100%"
    })

    .withPersonaOptions({
        assistant: {
            name: "Shopping Assistant",
            avatar: "🤖",
            tagline: "How can I help you today?"
        }
    });


// ----------------------------------
// MOUNT CHAT
// ----------------------------------

aiChat.mount(
    document.getElementById("chat-container")
);


// ----------------------------------
// CHAT INPUT FOCUS MANAGEMENT
// ----------------------------------

const chatContainer = document.getElementById("chat-container");

let shouldRestoreFocus = false;

function getChatInput() {
    return chatContainer.querySelector(
        'textarea, input, [contenteditable="true"]'
    );
}

function restoreChatFocus() {

    if (!shouldRestoreFocus) return;

    const input = getChatInput();

    if (input && document.activeElement !== input) {
        input.focus({ preventScroll: true });
    }
}


// Observe NLUX interface updates
const observer = new MutationObserver(() => {

    if (shouldRestoreFocus) {
        requestAnimationFrame(restoreChatFocus);
    }

});

observer.observe(chatContainer, {
    childList: true,
    subtree: true
});


// Detect send button interaction
chatContainer.addEventListener("pointerdown", (event) => {

    if (event.target.closest("button")) {
        shouldRestoreFocus = true;
    }

});


// Detect Enter submission
chatContainer.addEventListener("keydown", (event) => {

    if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
    ) {
        shouldRestoreFocus = true;
    }

});


// ----------------------------------
// TOGGLE CHAT WINDOW
// ----------------------------------

document.getElementById("chat-toggle")
    .addEventListener("click", () => {

        const chat = document.getElementById("chat-window");

        const isOpening =
            getComputedStyle(chat).display === "none";

        chat.style.display = isOpening ? "block" : "none";

        if (isOpening) {

            shouldRestoreFocus = true;

            requestAnimationFrame(() => {
                restoreChatFocus();
            });

        } else {

            shouldRestoreFocus = false;

        }

    });