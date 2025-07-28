chrome.runtime.onInstalled.addListener(() => {
    console.log("Layout Debug Extension Installed");
});

chrome.action.onClicked.addListener(async (tab) => {
    try {
        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            function: toggleLayoutDebug,
        });
    } catch (error) {
        console.error("Script injection failed:", err);
    }
});

function toggleLayoutDebug() {
    const body = document.body.classList;

    if (body.contains("layoutDebug")) {
        body.remove("layoutDebug");
        const styleTag = document.getElementById("layoutDebug-style");
        if (styleTag) styleTag.remove();
        chrome.action.setBadgeText({ text: "OFF" });
    } else {
        body.add("layoutDebug");
        const style = document.createElement("style");
        style.id = "layoutDebug-style";
        style.innerHTML = `
            body.layoutDebug * {
                outline: 1px solid rgba(0, 123, 255, 0.5) !important;
                outline-offset: -1px !important;
            }

            body.layoutDebug nav *,
            body.layoutDebug header *,
            body.layoutDebug footer * {
                outline-color: rgba(255, 193, 7, 0.7) !important;
            }

            body.layoutDebug main *,
            body.layoutDebug article *,
            body.layoutDebug section * {
                outline-color: rgba(40, 167, 69, 0.6) !important;
            }

            body.layoutDebug button,
            body.layoutDebug input,
            body.layoutDebug select,
            body.layoutDebug textarea,
            body.layoutDebug a {
                outline-color: rgba(255, 0, 115, 0.8) !important;
                outline-width: 2px !important;
            }

            body.layoutDebug *:hover {
                background-color: rgba(0, 123, 255, 0.1) !important;
                outline-width: 2px !important;
                outline-color: rgba(0, 123, 255, 0.8) !important;
                position: relative !important;
                z-index: 1000 !important;
            }

            body.layoutDebug .layoutDebug-hidden {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
    }
}
