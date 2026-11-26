const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const fs = require('fs');
const path = require('path');
const db = require('croxydb');
const config = require('../config.json');

const BAKIM_JSON_PATH = path.join(__dirname, '..', 'bakim.json');

function sahipId() {
  const v = config.sahip;
  if (typeof v === 'string') return v.trim();
  if (typeof v === 'number') return String(v);
  if (Array.isArray(v)) return String(v[0] || '').trim();
  return '';
}

function okuJson() {
  try {
    if (!fs.existsSync(BAKIM_JSON_PATH)) return {};
    return JSON.parse(fs.readFileSync(BAKIM_JSON_PATH, 'utf8')) || {};
  } catch { return {}; }
}
function dbGet(k) { try { return db.get(k); } catch { return undefined; } }
function dbSet(k, v) { try { db.set(k, v); } catch (e) { console.error('[bakim] db.set hatası:', e.message); } }

// db ve bakim.json — ikisinden biri açık ise bakım açık.
function bakimOku() {
  const json = okuJson();
  return {
    aktif: !!dbGet('bakim_modu') || !!json.aktif,
    acan: String(dbGet('bakim_acan') || json.acan || ''),
    sebep: dbGet('bakim_sebep') || json.sebep || '',
    baslangic: dbGet('bakim_baslangic') || json.baslangic || null,
  };
}
function bakimYetkili(userId) {
  const id = String(userId || '');
  if (!id) return false;
  const sahip = sahipId();
  if (sahip && id === sahip) return true;
  const { acan } = bakimOku();
  return !!acan && id === acan;
}
function bakimYaz(state) {
  const data = {
    aktif: !!state.aktif,
    acan: String(state.acan || ''),
    sebep: state.sebep || '',
    baslangic: state.baslangic || null,
  };
  try { fs.writeFileSync(BAKIM_JSON_PATH, JSON.stringify(data, null, 2), 'utf8'); }
  catch (e) { console.error('[bakim] bakim.json yazılamadı:', e.message); }
  dbSet('bakim_modu', data.aktif);
  dbSet('bakim_acan', data.acan);
  dbSet('bakim_sebep', data.sebep);
  dbSet('bakim_baslangic', data.baslangic);
  console.log(`[bakim] durum yazıldı: aktif=${data.aktif} acan=${data.acan || '-'}`);
  return data;
}
const bakim = { oku: bakimOku, yetkiliMi: bakimYetkili, yaz: bakimYaz, sahipId, BAKIM_JSON_PATH };

module.exports = {
    createButton(interaction, options) {
        const { user } = interaction;

        const id = options.id;
        const id_name = options.id_name;
        const label = options.label;
        const button_style = options.style;
        let emoji = options.emoji;

        if (id.includes("_")) {
            throw new TypeError("Geçersiz ID. '_' olmadan kullanın.");
        }

        if (id_name.includes("_")) {
            throw new TypeError("Geçersiz ID Name. '_' olmadan kullanın.");
        }

        if (!emoji) {
            emoji = null;
        }

        const button = new ButtonBuilder()
            .setCustomId(`${id_name}_${id}`)
            .setLabel(label)
            .setStyle(button_style);

        if (emoji) {
            button.setEmoji(emoji);
        }

        const row = new ActionRowBuilder().addComponents(button);

        return row;
    },

    deleteMessageButton(interaction, options) {
        const { user } = interaction;

        const label = options.label;
        const style = options.style;
        let emoji = options.emoji;

        if (!emoji) {
            emoji = null;
        }

        const button = new ButtonBuilder()
            .setCustomId(`clearMessageButton_${user.id}`)
            .setLabel(label)
            .setStyle(style);

        if (emoji) {
            button.setEmoji(emoji);
        }

        const row = new ActionRowBuilder().addComponents(button);

        return row;
    },

    bakim
};
