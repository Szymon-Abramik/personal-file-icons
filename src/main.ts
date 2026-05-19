import { Plugin, setIcon } from "obsidian";

const EXPLORER_SELECTOR = ".workspace-leaf-content[data-type='file-explorer']";
const FOLDER_SELECTOR = ".nav-folder-title";
const FILE_SELECTOR = ".nav-file-title";
const ICON_MARKER_CLASS = "personal-file-icons-icon";
const ENTRY_CLASS = "personal-file-icons-entry";

class PersonalFileIconsPlugin extends Plugin {
  private observers: MutationObserver[] = [];
  private refreshTimeout: number | null = null;
  private isApplying = false;

  async onload(): Promise<void> {
    this.registerDomEvent(window, "load", () => this.scheduleRefresh());
    this.registerEvent(this.app.workspace.on("layout-change", () => this.scheduleRefresh(true)));
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.scheduleRefresh()));
    this.registerEvent(this.app.vault.on("create", () => this.scheduleRefresh()));
    this.registerEvent(this.app.vault.on("delete", () => this.scheduleRefresh()));
    this.registerEvent(this.app.vault.on("rename", () => this.scheduleRefresh()));

    this.attachExplorerObservers();
    this.scheduleRefresh();
  }

  onunload(): void {
    this.disconnectObservers();
    if (this.refreshTimeout !== null) {
      window.clearTimeout(this.refreshTimeout);
      this.refreshTimeout = null;
    }
    document.querySelectorAll(`.${ICON_MARKER_CLASS}`).forEach((icon) => icon.remove());
    document.querySelectorAll(`.${ENTRY_CLASS}`).forEach((entry) => entry.classList.remove(ENTRY_CLASS));
  }

  private scheduleRefresh(reattach = false): void {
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

  private attachExplorerObservers(): void {
    this.disconnectObservers();

    document.querySelectorAll<HTMLElement>(EXPLORER_SELECTOR).forEach((explorer) => {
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

  private disconnectObservers(): void {
    for (const observer of this.observers) {
      observer.disconnect();
    }
    this.observers = [];
  }

  private refreshIcons(): void {
    this.isApplying = true;

    document.querySelectorAll<HTMLElement>(EXPLORER_SELECTOR).forEach((explorer) => {
      explorer.querySelectorAll<HTMLElement>(FOLDER_SELECTOR).forEach((entry) => {
        this.decorateEntry(entry, "folder-closed");
      });

      explorer.querySelectorAll<HTMLElement>(FILE_SELECTOR).forEach((entry) => {
        const path = entry.getAttribute("data-path") ?? "";
        const iconName = path.toLowerCase().endsWith(".excalidraw") ? "pen-tool" : "file";
        this.decorateEntry(entry, iconName);
      });
    });

    this.isApplying = false;
  }

  private decorateEntry(entry: HTMLElement, iconName: string): void {
    const label = entry.querySelector<HTMLElement>(".tree-item-inner");
    if (!label) {
      return;
    }

    entry.classList.add(ENTRY_CLASS);

    let iconEl = entry.querySelector<HTMLElement>(`:scope > .${ICON_MARKER_CLASS}`);
    if (!iconEl) {
      iconEl = document.createElement("span");
      iconEl.className = ICON_MARKER_CLASS;
      label.before(iconEl);
    }

    setIcon(iconEl, iconName);
  }
}

export = PersonalFileIconsPlugin;
