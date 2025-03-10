chrome.runtime.onInstalled.addListener(() => {
    console.log("Extension Installed");
});

chrome.action.onClicked.addListener((tab) => {
    console.log("Button clicked!");

    chrome.scripting
        .executeScript({
            target: { tabId: tab.id },
            function: toggleLayoutDebug,
        })
        .catch((err) => console.error("Script injection failed:", err));
});

function toggleLayoutDebug() {
    if (document.body.classList.contains("layoutDebug")) {
        document.body.classList.remove("layoutDebug");
        const styleTag = document.getElementById("layoutDebug-style");
        if (styleTag) styleTag.remove();
        chrome.action.setBadgeText({ text: "OFF" });
    } else {
        document.body.classList.add("layoutDebug");
        const style = document.createElement("style");
        style.id = "layoutDebug-style";
        style.innerHTML = `
            * {
                outline: 1px solid rgb(0, 0, 255) !important;
            }
            nav *,
            button *,
            input *,
            select *,
            textarea * {
                outline: 1px solid rgb(255, 0, 115) !important;
            }
            *:hover {
                box-shadow:
                    0 1px 1px hsl(0deg 0% 0% / 0.075),
                    0 2px 2px hsl(0deg 0% 0% / 0.075),
                    0 4px 4px hsl(0deg 0% 0% / 0.075),
                    0 8px 8px hsl(0deg 0% 0% / 0.075),
                    0 16px 16px hsl(0deg 0% 0% / 0.075) !important;
            }
        `;
        document.head.appendChild(style);
    }
}
