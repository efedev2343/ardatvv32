const { PermissionsBitField } = require("discord.js");
const { EmbedBuilder } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "forceban",
  description: "ID ile kullanıcı yasaklarsın!",
  type: 1,
  options: [
    {
      name: "id",
      description: "Lütfen bir kullanıcı ID girin!",
      type: 3,
      required: true
    },
    {
      name: "sebep",
      description: "Yasaklama sebebini girin!",
      type: 3,
      required: false
    }
  ],

  run: async (client, interaction) => {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
      return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Üyeleri Yasakla Yetkin Yok!", ephemeral: true }).catch(() => {});
    }

    const id = interaction.options.getString("id");
    const sebep = interaction.options.getString("sebep") || "Belirtilmedi";

    try {
      await interaction.guild.members.ban(id, { reason: sebep });

      const embed = new EmbedBuilder()
        .setColor("Random")
        .setDescription(`${id} <a:onay_2:1572348789304332470>  | ID'li kullanıcı başarıyla yasaklandı!\n**Sebep:** ${sebep}`);
      await interaction.reply({ embeds: [embed] }).catch(() => {});

      // Ban logu artık index.js'teki GuildBanAdd handler'ından
      // /log-kur -> ceza-log_ kanalına gönderiliyor. Burada tekrar gönderilmiyor.

    } catch (error) {
      let errorMessage = "<:carpi:1573710006044590201>" + "  | Kullanıcı yasaklanırken bir hata oluştu!";
      if (error.code === 50013) {
        errorMessage = "<:carpi:1573710006044590201>" + "  | Kullanıcıyı yasaklamak için yeterli yetkim yok!";
      } else if (error.code === 10013) {
        errorMessage = "<:carpi:1573710006044590201>" + "  | Geçersiz kullanıcı ID'si!";
      }

      const errorEmbed = new EmbedBuilder()
        .setColor("Red")
        .setDescription(errorMessage);
      await interaction.reply({ embeds: [errorEmbed], ephemeral: true }).catch(() => {});
    }
  }
};
