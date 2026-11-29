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
                outline: 1px solid rgba(0, 0, 255, 0.12) !important;
                outline-offset: -1px !important;
            }

            body.layoutDebug :where(div, span, p, ul, ol, li, dl, dt, dd),
            body.layoutDebug :where(div, span, p, ul, ol, li, dl, dt, dd) * {
                outline-color: rgba(0, 123, 255, 0.2) !important;
            }

            /* 🟡 Header/Footer/Nav */
            body.layoutDebug header,
            body.layoutDebug header *,
            body.layoutDebug nav,
            body.layoutDebug nav *,
            body.layoutDebug footer,
            body.layoutDebug footer * {
                outline-color: rgba(255, 193, 7, 0.3) !important;
            }

            /* 🟢 Main Content Areas */
            body.layoutDebug main,
            body.layoutDebug main *,
            body.layoutDebug section,
            body.layoutDebug section *,
            body.layoutDebug article,
            body.layoutDebug article * {
                outline-color: rgba(40, 167, 69, 0.3) !important;
            }

            /* 🔴 Aside / Sidebar */
            body.layoutDebug aside,
            body.layoutDebug aside * {
                outline-color: rgba(220, 53, 69, 0.3) !important;
            }

            /* 💖 Interactive Elements */
            body.layoutDebug button,
            body.layoutDebug input,
            body.layoutDebug select,
            body.layoutDebug textarea,
            body.layoutDebug a {
                outline: 1px solid rgba(255, 0, 115, 0.35) !important;
            }

            /* 🟣 Media + Forms */
            body.layoutDebug :where(img, svg, video, audio, picture, form, fieldset, legend, label),
            body.layoutDebug :where(img, svg, video, audio, picture, form, fieldset, legend, label) * {
                outline-color: rgba(111, 66, 193, 0.25) !important;
            }

            /* 🔶 Tables */
            body.layoutDebug :where(table, tr, td, th, thead, tbody, tfoot),
            body.layoutDebug :where(table, tr, td, th, thead, tbody, tfoot) * {
                outline-color: rgba(255, 87, 34, 0.2) !important;
            }

            /* 💠 App Root Containers */
            body.layoutDebug #root,
            body.layoutDebug #app,
            body.layoutDebug [id^="__next"] {
                outline: 2px dashed rgba(0, 255, 255, 0.35) !important;
            }

            /* ✨ Hover Effect */
            body.layoutDebug *:hover:not(:has(*:hover)),
            body.layoutDebug #root:hover:not(:has(*:hover)),
            body.layoutDebug #app:hover:not(:has(*:hover)),
            body.layoutDebug [id^="__next"]:hover:not(:has(*:hover)) {
                outline: 2px solid rgba(255, 0, 115, 1) !important;
                box-shadow: 0 1px 1px hsla(0, 0%, 0%, 0.05), 0 2px 4px hsla(0, 0%, 0%, 0.05), 0 4px 8px hsla(0, 0%, 0%, 0.05) !important;
                z-index: 9999;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
        return true;
    }
}
