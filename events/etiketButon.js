const { Events } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: Events.InteractionCreate,

  run: async (client, interaction) => {
    if (!interaction?.isButton?.()) return;
    if (!interaction?.customId || !interaction?.user?.id) return;
    if (!interaction.customId.startsWith("etiketBildirim")) return;

    try {
      const [action, userId] = interaction.customId.split("_");

      if (!userId || interaction.user.id !== userId) {
        return await interaction.reply({
          content: "<:carpi:1573710006044590201>" + " Bu butonu sadece etiketlenen kişi kullanabilir!",
          ephemeral: true
        }).catch(() => {});
      }

      if (action === "etiketBildirimAc") {
        db.delete(`etiketKapat_${userId}`);
        await interaction.reply({
          content: "<a:onay_2:1572348789304332470>" + " Etiket bildirimleri AÇILDI!",
          ephemeral: true
        }).catch(() => {});
      } else if (action === "etiketBildirimKapat") {
        db.set(`etiketKapat_${userId}`, true);
        await interaction.reply({
          content: "<:carpi:1573710006044590201>" + " Etiket bildirimleri KAPATILDI!",
          ephemeral: true
        }).catch(() => {});
      }
    } catch (error) {
      console.error("[BUTON HATASI]", error);
    }
  }
};
