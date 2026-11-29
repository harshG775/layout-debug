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
                outline: 1px solid rgba(0, 0, 255, 0.2) !important;
                outline-offset: -1px !important;
            }

            /* 🟡 Header/Footer/Nav */
            body.layoutDebug header *,
            body.layoutDebug nav *,
            body.layoutDebug footer * {
                outline-color: rgba(255, 193, 7, 0.6) !important;
            }

            /* 🟢 Main Content Areas */
            body.layoutDebug main *,
            body.layoutDebug section *,
            body.layoutDebug article * {
                outline-color: rgba(40, 167, 69, 0.6) !important;
            }

            /* 🔴 Aside / Sidebar */
            body.layoutDebug aside * {
                outline-color: rgba(220, 53, 69, 0.6) !important;
            }

            /* 💖 Interactive Elements */
            body.layoutDebug button,
            body.layoutDebug input,
            body.layoutDebug select,
            body.layoutDebug textarea,
            body.layoutDebug a {
                outline: 2px solid rgba(255, 0, 115, 0.7) !important;
            }

            /* 🟣 Media + Forms */
            body.layoutDebug img *,
            body.layoutDebug svg *,
            body.layoutDebug video *,
            body.layoutDebug audio *,
            body.layoutDebug picture *,
            body.layoutDebug form *,
            body.layoutDebug fieldset *,
            body.layoutDebug legend *,
            body.layoutDebug label * {
                outline-color: rgba(111, 66, 193, 0.5) !important;
            }

            /* 🔶 Tables */
            body.layoutDebug table *,
            body.layoutDebug tr *,
            body.layoutDebug td *,
            body.layoutDebug th *,
            body.layoutDebug thead *,
            body.layoutDebug tbody *,
            body.layoutDebug tfoot * {
                outline-color: rgba(255, 87, 34, 0.4) !important;
            }

            /* 🔷 Text and Grouping Elements */
            body.layoutDebug div *,
            body.layoutDebug span *,
            body.layoutDebug p *,
            body.layoutDebug ul *,
            body.layoutDebug ol *,
            body.layoutDebug li *,
            body.layoutDebug dl *,
            body.layoutDebug dt *,
            body.layoutDebug dd * {
                outline-color: rgba(0, 123, 255, 0.4) !important;
            }

            /* 💠 App Root Containers */
            body.layoutDebug #root,
            body.layoutDebug #app,
            body.layoutDebug [id^="__next"] {
                outline: 3px dashed rgba(0, 255, 255, 0.7) !important;
            }

            /* ✨ Hover Effect */
            body.layoutDebug *:hover {
                box-shadow: 0 1px 1px hsla(0, 0%, 0%, 0.05), 0 2px 4px hsla(0, 0%, 0%, 0.05), 0 4px 8px hsla(0, 0%, 0%, 0.05) !important;
                z-index: 9999;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
        return true;
    }
}
