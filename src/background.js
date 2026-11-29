chrome.runtime.onInstalled.addListener(() => {
    console.log("Layout Debug Extension Installed");
});

chrome.action.onClicked.addListener(async (tab) => {
    try {
        const [result] = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            function: toggleLayoutDebug,
        });

        const isOn = Boolean(result?.result);
        await chrome.action.setBadgeText({ tabId: tab.id, text: isOn ? "ON" : "" });
        await chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: "#2563eb" });
    } catch (error) {
        console.error("Script injection failed:", error);
    }
});

function toggleLayoutDebug() {
    const className = "layoutDebug";
    const styleId = "layoutDebug-style";
    const body = document.body;

    if (!body) return false;

    const isActive = body.classList.contains(className);

    if (isActive) {
        body.classList.remove(className);
        const styleTag = document.getElementById(styleId);
        if (styleTag) styleTag.remove();
        return false;
    } else {
        body.classList.add(className);
        const style = document.createElement("style");
        style.id = styleId;
        style.innerHTML = `
            body.layoutDebug * {
                outline: 1px solid rgba(37, 99, 235, 0.35) !important;
            }

            body.layoutDebug *:hover {
                outline-color: rgba(220, 38, 38, 0.8) !important;
                background: rgba(220, 38, 38, 0.08) !important;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
        return true;
    }
}
