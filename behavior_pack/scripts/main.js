import { world, system } from "@minecraft/server";
import { ModalFormData } from "@minecraft/server-ui";

const AMULET_ID = "x1miya:sorting_amulet";
const STORAGE_IDS = new Set([
  "minecraft:chest",
  "minecraft:trapped_chest",
  "minecraft:barrel"
]);

const PROP_HOTBAR = "x1_qs_hotbar";
const PROP_RADIUS = "x1_qs_radius";
const PROP_LANG = "x1_qs_lang";

const activeJobs = new Map();

const MSG = {
  en: {
    scanning: "§bQuickStack+ §7// Scanning nearby containers...",
    done: (items, chests) => `§bQuickStack+ §a// Stacked ${items} items into ${chests} container(s)!`,
    none: "§bQuickStack+ §7// No matching containers found nearby.",
    uiTitle: "QuickStack+ Settings",
    uiHotbar: "Include Hotbar Slots (0–8)",
    uiRadius: "Scan Radius (blocks)",
    uiLang: "Language",
    saved: "§b[QuickStack+] §aSettings saved! Use the amulet normally to sort."
  },
  ru: {
    scanning: "§bQuickStack+ §7// Сканирую ближайшие хранилища...",
    done: (items, chests) => `§bQuickStack+ §a// Перенесено ${items} предм. в ${chests} конт.!`,
    none: "§bQuickStack+ §7// Подходящих сундуков рядом не найдено.",
    uiTitle: "Настройки QuickStack+",
    uiHotbar: "Включать слоты хотбара (0–8)",
    uiRadius: "Радиус поиска (блоки)",
    uiLang: "Язык",
    saved: "§b[QuickStack+] §aНастройки сохранены! Нажми ПКМ (без Shift) для сортировки."
  }
};

function getPlayerConfig(player) {
  const includeHotbar = player.getDynamicProperty(PROP_HOTBAR) === true;
  const radiusRaw = player.getDynamicProperty(PROP_RADIUS);
  const radius = typeof radiusRaw === "number" ? Math.max(4, Math.min(16, radiusRaw)) : 16;
  const lang = player.getDynamicProperty(PROP_LANG) === "ru" ? "ru" : "en";
  return { includeHotbar, radius, lang };
}

function getItemSignature(item) {
  let sig = item.typeId + "|" + (item.nameTag ?? "");
  const lore = item.getLore();
  if (lore && lore.length > 0) sig += "|L:" + lore.join("\n");
  const ench = item.getComponent("minecraft:enchantable");
  if (ench) {
    const list = ench.getEnchantments()
      .map((e) => `${e.type.id}:${e.level}`)
      .sort()
      .join(",");
    if (list) sig += "|E:" + list;
  }
  const dur = item.getComponent("minecraft:durability");
  if (dur && dur.damage > 0) sig += "|D:" + dur.damage;
  return sig;
}

function transferToContainer(playerInv, container, startSlot) {
  const cSize = container.size;
  const chestSigs = new Set();
  for (let i = 0; i < cSize; i++) {
    const it = container.getItem(i);
    if (it) chestSigs.add(getItemSignature(it));
  }
  if (chestSigs.size === 0) return 0;

  let movedTotal = 0;
  for (let pSlot = startSlot; pSlot < playerInv.size; pSlot++) {
    const pItem = playerInv.getItem(pSlot);
    if (!pItem || pItem.typeId === AMULET_ID) continue;

    const sig = getItemSignature(pItem);
    if (!chestSigs.has(sig)) continue;

    let remaining = pItem.amount;
    const maxStack = pItem.maxAmount;

    // Pass 1: merge into partial matching stacks
    for (let cSlot = 0; cSlot < cSize && remaining > 0; cSlot++) {
      const cItem = container.getItem(cSlot);
      if (!cItem || cItem.amount >= maxStack) continue;
      if (getItemSignature(cItem) !== sig) continue;

      const space = maxStack - cItem.amount;
      const move = Math.min(space, remaining);
      cItem.amount += move;
      container.setItem(cSlot, cItem);
      remaining -= move;
      movedTotal += move;
    }

    // Pass 2: move remainder into empty container slots
    if (remaining > 0) {
      for (let cSlot = 0; cSlot < cSize && remaining > 0; cSlot++) {
        if (container.getItem(cSlot) !== undefined) continue;
        const clone = pItem.clone();
        clone.amount = remaining;
        container.setItem(cSlot, clone);
        movedTotal += remaining;
        remaining = 0;
      }
    }

    if (remaining === 0) {
      playerInv.setItem(pSlot, undefined);
    } else if (remaining < pItem.amount) {
      pItem.amount = remaining;
      playerInv.setItem(pSlot, pItem);
    }
  }
  return movedTotal;
}

function* quickStackJob(player, origin, dim, cfg) {
  const t = MSG[cfg.lang];
  const invComp = player.getComponent("minecraft:inventory");
  if (!invComp || !invComp.container) return;
  const playerInv = invComp.container;
  const startSlot = cfg.includeHotbar ? 0 : 9;

  const r = cfg.radius;
  const r2 = r * r;
  const ox = Math.floor(origin.x);
  const oy = Math.floor(origin.y);
  const oz = Math.floor(origin.z);

  let totalItems = 0;
  let totalChests = 0;
  let checked = 0;

  for (let dy = -r; dy <= r; dy++) {
    const dy2 = dy * dy;
    const y = oy + dy;
    if (y < -64 || y > 320) continue;

    for (let dx = -r; dx <= r; dx++) {
      const rem = r2 - dy2 - dx * dx;
      if (rem < 0) continue;
      const zLim = Math.floor(Math.sqrt(rem));

      for (let dz = -zLim; dz <= zLim; dz++) {
        checked++;
        try {
          const block = dim.getBlock({ x: ox + dx, y, z: oz + dz });
          if (block && STORAGE_IDS.has(block.typeId)) {
            const bInv = block.getComponent("minecraft:inventory");
            if (bInv && bInv.container) {
              const moved = transferToContainer(playerInv, bInv.container, startSlot);
              if (moved > 0) {
                totalItems += moved;
                totalChests += 1;
              }
            }
          }
        } catch {}

        // Yield every 160 blocks to guarantee smooth 20 TPS on mobile & Realms
        if (checked % 160 === 0) yield;
      }
    }
  }

  activeJobs.delete(player.id);
  try {
    if (totalItems > 0) {
      player.playSound("random.chestclosed", { volume: 0.65, pitch: 1.25 });
      player.onScreenDisplay.setActionBar(t.done(totalItems, totalChests));
    } else {
      player.playSound("note.bass", { volume: 0.4, pitch: 0.8 });
      player.onScreenDisplay.setActionBar(t.none);
    }
  } catch {}
}

function openSettings(player) {
  const cfg = getPlayerConfig(player);
  const t = MSG[cfg.lang];
  const form = new ModalFormData()
    .title(t.uiTitle)
    .toggle(t.uiHotbar, cfg.includeHotbar)
    .slider(t.uiRadius, 4, 16, 2, cfg.radius)
    .dropdown(t.uiLang, ["English", "Русский"], cfg.lang === "ru" ? 1 : 0);

  form.show(player).then((res) => {
    if (res.canceled || !res.formValues) return;
    const [hotbar, radius, langIdx] = res.formValues;
    player.setDynamicProperty(PROP_HOTBAR, Boolean(hotbar));
    player.setDynamicProperty(PROP_RADIUS, Number(radius));
    player.setDynamicProperty(PROP_LANG, langIdx === 1 ? "ru" : "en");
    const newLang = langIdx === 1 ? "ru" : "en";
    player.sendMessage(MSG[newLang].saved);
  });
}

world.afterEvents.itemUse.subscribe((ev) => {
  if (!ev.itemStack || ev.itemStack.typeId !== AMULET_ID) return;
  const player = ev.source;
  if (!player) return;

  if (player.isSneaking) {
    openSettings(player);
    return;
  }

  const prevJob = activeJobs.get(player.id);
  if (prevJob !== undefined) {
    system.clearJob(prevJob);
    activeJobs.delete(player.id);
  }

  const cfg = getPlayerConfig(player);
  const t = MSG[cfg.lang];
  player.playSound("chime.amethyst_block", { volume: 0.8, pitch: 1.15 });
  player.onScreenDisplay.setActionBar(t.scanning);

  const jobId = system.runJob(
    quickStackJob(player, { ...player.location }, player.dimension, cfg)
  );
  activeJobs.set(player.id, jobId);
});
