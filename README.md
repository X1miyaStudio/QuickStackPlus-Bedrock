# 🇬🇧 QuickStack+ — Minecraft Bedrock Edition

<p align="left">
  <img src="https://img.shields.io/badge/Language-English-00FF88?style=flat-square" alt="English" />
  <a href="README_RU.md"><img src="https://img.shields.io/badge/%D0%AF%D0%B7%D1%8B%D0%BA-%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-0D1117?style=flat-square&logo=googletranslate&logoColor=white" alt="Русская версия" /></a>
</p>

![Cover](cover_en.png)

**QuickStack+ (Bedrock)** brings effortless one-tap storage sorting to **Minecraft Bedrock Edition `1.21.60+ / 26.x`** — designed specifically to eliminate tedious manual chest sorting on touchscreens, controllers, and PC! Built on the stable **Bedrock Script API** (`@minecraft/server 1.17.0` + `@minecraft/server-ui 1.3.0`) with **zero passive tick loops** and **zero experimental toggles required**.

[![RealisticNode — 10% Off with code X1MIYA](https://x1miyastudio.github.io/assets/partners/realisticnode_837x80.png)](https://realisticnode.com/x1miya)

*Hosting partner (Affiliate link): Get **10% off** your Minecraft server with **[RealisticNode](https://realisticnode.com/x1miya)** — use promo code **X1MIYA** after clicking the link!*

---

## Key Features

- **Craftable Sorting Amulet:** Craft a reusable, enchanted-glint **Sorting Amulet** with a handcrafted 16×16 pixel-art icon.
- **One-Tap Quick-Stack:** Use the amulet near your storage room to scan all **Chests, Trapped Chests, and Barrels** in a spherical radius (configurable **4 – 16 blocks**, default **16**). Only items already present in a container are moved there, keeping your storage layout completely intact.
- **Partial Stack Merging & Empty-Slot Placement:** Automatically tops up incomplete stacks up to `maxAmount` first, then places remaining matching items into open slots of that container.
- **Strict Enchantment, Name & Durability Safety:** Compares item ID, custom name, lore, enchantments, and durability damage — enchanted or renamed gear will never mix with plain items.
- **Zero Lag Spikes (Mobile & Realms Ready):** Powered by Bedrock's `system.runJob` tick-spread generator (`160` blocks per yield) and 100% event-driven (`itemUse`) — zero CPU usage when idle!
- **Native Bedrock Settings UI (Sneak + Use):** Crouch and use the Sorting Amulet to open a clean per-player `ModalFormData` menu to toggle **Hotbar Protection (slots 0–8)**, adjust **Scan Radius (`4–16` blocks)**, and switch **Language (English / Русский)**.

## Crafting Recipe — Sorting Amulet

Craft at a standard Crafting Table:

| Row | Pattern |
| :--- | :--- |
| Top | `_` · **Chain** · `_` |
| Middle | **Redstone** · **Amethyst Shard** · **Redstone** |
| Bottom | `_` · **Chest** · `_` |

## Controls

- **Use (Right-Click / Tap & Hold):** Run quick-stack scan around you and show live count of stacked items & containers in the actionbar.
- **Sneak + Use:** Open your personal **QuickStack+ Settings** menu (saved per player via dynamic properties).

## Installation

1. Download **`QuickStackPlus_Bedrock_v1.0.0.mcaddon`**.
2. Double-click / open with **Minecraft Bedrock Edition** — both **Behavior Pack** and **Resource Pack** import automatically.
3. Activate both packs in your world settings. **No experimental toggles required.**

## Compatibility & Technical Details

- **Minecraft Bedrock Edition:** `1.21.60+` / `26.x` (Windows, Android, iOS, Consoles, Realms)
- **Script API:** Stable `@minecraft/server 1.17.0` & `@minecraft/server-ui 1.3.0` (no Beta APIs required)
- **License:** All Rights Reserved (free for personal play, servers, Realms, free modpacks, and videos/streams; no re-uploads or redistribution)
- **Source & Releases:** [GitHub — X1miyaStudio/QuickStackPlus-Bedrock](https://github.com/X1miyaStudio/QuickStackPlus-Bedrock)
- **Official Studio Hub:** [x1miyastudio.github.io](https://x1miyastudio.github.io/)
