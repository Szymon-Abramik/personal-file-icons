"use strict";
const obsidian_1 = require("obsidian");
const EXPLORER_SELECTOR = ".workspace-leaf-content[data-type='file-explorer']";
const FOLDER_SELECTOR = ".nav-folder-title";
const FILE_SELECTOR = ".nav-file-title";
const ICON_MARKER_CLASS = "personal-file-icons-icon";
const ENTRY_CLASS = "personal-file-icons-entry";
class PersonalFileIconsPlugin extends obsidian_1.Plugin {
    constructor() {
        super(...arguments);
        this.observers = [];
        this.refreshTimeout = null;
        this.isApplying = false;
    }
    async onload() {
        this.registerDomEvent(window, "load", () => this.scheduleRefresh());
        this.registerEvent(this.app.workspace.on("layout-change", () => this.scheduleRefresh(true)));
        this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.scheduleRefresh()));
        this.registerEvent(this.app.vault.on("create", () => this.scheduleRefresh()));
        this.registerEvent(this.app.vault.on("delete", () => this.scheduleRefresh()));
        this.registerEvent(this.app.vault.on("rename", () => this.scheduleRefresh()));
        this.attachExplorerObservers();
        this.scheduleRefresh();
    }
    onunload() {
        this.disconnectObservers();
        if (this.refreshTimeout !== null) {
            window.clearTimeout(this.refreshTimeout);
            this.refreshTimeout = null;
        }
        document.querySelectorAll(`.${ICON_MARKER_CLASS}`).forEach((icon) => icon.remove());
        document.querySelectorAll(`.${ENTRY_CLASS}`).forEach((entry) => entry.classList.remove(ENTRY_CLASS));
    }
    scheduleRefresh(reattach = false) {
        if (reattach) {
            this.attachExplorerObservers();
        }
        if (this.refreshTimeout !== null) {
            return;
        }
        this.refreshTimeout = window.setTimeout(() => {
            this.refreshTimeout = null;
            this.refreshIcons();
        }, 50);
    }
    attachExplorerObservers() {
        this.disconnectObservers();
        document.querySelectorAll(EXPLORER_SELECTOR).forEach((explorer) => {
            const observer = new MutationObserver(() => {
                if (this.isApplying) {
                    return;
                }
                this.scheduleRefresh();
            });
            observer.observe(explorer, {
                childList: true,
                subtree: true,
            });
            this.observers.push(observer);
        });
    }
    disconnectObservers() {
        for (const observer of this.observers) {
            observer.disconnect();
        }
        this.observers = [];
    }
    refreshIcons() {
        this.isApplying = true;
        document.querySelectorAll(EXPLORER_SELECTOR).forEach((explorer) => {
            explorer.querySelectorAll(FOLDER_SELECTOR).forEach((entry) => {
                this.decorateEntry(entry, "folder-closed");
            });
            explorer.querySelectorAll(FILE_SELECTOR).forEach((entry) => {
                var _a;
                const path = (_a = entry.getAttribute("data-path")) !== null && _a !== void 0 ? _a : "";
                const iconName = path.toLowerCase().endsWith(".excalidraw") ? "pen-tool" : "file";
                this.decorateEntry(entry, iconName);
            });
        });
        this.isApplying = false;
    }
    decorateEntry(entry, iconName) {
        const label = entry.querySelector(".tree-item-inner");
        if (!label) {
            return;
        }
        entry.classList.add(ENTRY_CLASS);
        let iconEl = entry.querySelector(`:scope > .${ICON_MARKER_CLASS}`);
        if (!iconEl) {
            iconEl = document.createElement("span");
            iconEl.className = ICON_MARKER_CLASS;
            label.before(iconEl);
        }
        (0, obsidian_1.setIcon)(iconEl, iconName);
    }
}
module.exports = PersonalFileIconsPlugin;
