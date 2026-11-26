const { Client, PermissionsBitField } = require("discord.js");
const config = require("../config.json");

// Bot sahibinin ID'si config.json içinden alınır
const BOT_OWNER_ID = config["sahip"];

module.exports = {
    name: "restart",
    description: "Botu yeniden başlatır.",
    type: 1,
    run: async (client, interaction) => {
        // Komutu kullanan kişinin bot sahibi olup olmadığını kontrol et
        if (interaction.user.id !== BOT_OWNER_ID) {
            return await interaction.reply({ content: "Bu kod sadece bot sahbi özel", ephemeral: true }).catch(() => {});
        }

        // Kullanıcıya botun yeniden başlatılmakta olduğunu bildir
        await interaction.reply({ content: "Bot yeniden başlatılıyor...", ephemeral: true }).catch(() => {});
        process.exit(); // Botu kapat ve yeniden başlat
    }
};