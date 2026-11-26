const { Client, EmbedBuilder, PermissionsBitField } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "küfür-engel",
  description: "Küfür Engel Sistemini Açıp Kapatırsın!",
  type: 1,
  options: [
    {
      type: 3,
      name: "seçenek",
      description: "Sistemi kapatacak mısın yoksa açacak mısın?",
      required: true,
      choices: [
        {
          name: "Aç",
          value: "ac"
        },
        {
          name: "Kapat",
          value: "kapat"
        }
      ]
    }
  ],

  run: async (client, interaction) => {
    const { user, guild, options } = interaction;
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
      return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Rolleri Yönet Yetkin Yok!", ephemeral: true }).catch(() => {});
    }

    const kufurEngelSystemTrue = options.getString("seçenek");
    const kufurEngelSystem = db.fetch(`kufurengel_${interaction.guild.id}`);
    const kufurengelDate = db.fetch(`kufurengelDate_${interaction.guild.id}`);

    switch (kufurEngelSystemTrue) {
      case "ac": {
        if (kufurEngelSystem && kufurengelDate) {
          const date = new EmbedBuilder()
            .setDescription(`<:carpi:1573710006044590201>  | Bu sistem <t:${parseInt(kufurengelDate.date / 1000)}:R> önce açılmış!`);

          return await interaction.reply({ embeds: [date] }).catch(() => {});
        }

        db.set(`kufurengel_${interaction.guild.id}`, true);
        db.set(`kufurengelDate_${interaction.guild.id}`, { date: Date.now() });

        const embed = new EmbedBuilder()
          .setColor("Green")
          .setDescription("<a:onay_2:1572348789304332470>" + "  | Küfür engel sistemi başarıyla açıldı!")
          .addFields(
            { name: "Açan Kullanıcı", value: user.tag, inline: true },
            { name: "Sunucu", value: guild.name, inline: true },
            { name: "Açılma Zamanı", value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
          )

        return await interaction.reply({ embeds: [embed] }).catch(() => {});
      }

      case "kapat": {
        if (!kufurEngelSystem) {
          return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Küfür engel sistemi zaten kapalı." }).catch(() => {});
        }

        db.delete(`kufurengel_${interaction.guild.id}`);
        db.delete(`kufurengelDate_${interaction.guild.id}`);

        const embed = new EmbedBuilder()
          .setColor("Red")
          .setDescription("<a:onay_2:1572348789304332470>" + "  | Küfür engel sistemi başarıyla kapatıldı!")
          .addFields(
            { name: "Kapatan Kullanıcı", value: user.tag, inline: true },
            { name: "Sunucu", value: guild.name, inline: true },
            { name: "Kapatılma Zamanı", value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
          )

        return await interaction.reply({ embeds: [embed] }).catch(() => {});
      }
    }
  }
};
