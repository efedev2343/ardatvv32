const { Client, EmbedBuilder, PermissionsBitField } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "capslock-engel",
  description: "CapsLock Engel Sistemini Açıp Kapatırsın!",
  type: 1,
  options: [
    {
      type: 3,
      name: "seçenek",
      description: "Sistemi kapatacak mısın yoksa açacak mısın?",
      required: true,
      choices: [
        { name: "Aç", value: "ac" },
        { name: "Kapat", value: "kapat" }
      ]
    }
  ],

  run: async (client, interaction) => {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
      return await interaction.reply({ content: `<:carpi:1573710006044590201>  | Rolleri Yönet Yetkin Yok!`, ephemeral: true }).catch(() => {});
    }

    const seçenek = interaction.options.getString("seçenek");
    const capslockSystem = db.fetch(`capslockengel_${interaction.guild.id}`);

    if (seçenek === "ac") {
      if (capslockSystem) {
        const capslockSystemDate = db.fetch(`capslockSystemDate_${interaction.guild.id}`);
        if (capslockSystemDate) {
          return await interaction.reply({
            embeds: [
              new EmbedBuilder().setDescription(`<:carpi:1573710006044590201>  | Bu sistem <t:${parseInt(capslockSystemDate / 1000)}:R> önce açılmış!`)
            ]
          }).catch(() => {});
        }
      }
      db.set(`capslockengel_${interaction.guild.id}`, true);
      db.set(`capslockSystemDate_${interaction.guild.id}`, Date.now());
      return await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("Random")
            .setDescription("<a:onay_2:1572348789304332470>" + "  | Başarılı bir şekilde sistem açıldı!")
        ]
      }).catch(() => {});
    }

    if (seçenek === "kapat") {
      if (!capslockSystem) {
        return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Bu sistem zaten kapalı!", ephemeral: true }).catch(() => {});
      }
      db.delete(`capslockengel_${interaction.guild.id}`);
      db.delete(`capslockSystemDate_${interaction.guild.id}`);
      return await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("Random")
            .setDescription("<a:onay_2:1572348789304332470>" + "  | Başarılı bir şekilde sistem kapatıldı!")
        ]
      }).catch(() => {});
    }
  }
};
