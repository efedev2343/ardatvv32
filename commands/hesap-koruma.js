const { Client, EmbedBuilder } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "hesap-koruma",
  description: "Hesap Koruma Sistemini Açıp Kapatırsın!",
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
    },
    {
      name: "kanal",
      description: "logların düşeceği kanal!",
      type: 7,
      required: true
    }
  ],

  run: async (client, interaction) => {
    const { options } = interaction;
    if (!interaction.member.permissions.has("MANAGE_ROLES")) return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Rolleri Yönet Yetkin Yok!", ephemeral: true }).catch(() => {});

    const kanal4 = options.getChannel("kanal");
    const hesapkorumaSystemTrue = options.getString("seçenek");
    const hesapkorumaSystem = db.fetch(`hesapkoruma_${interaction.guild.id}`);

    switch (hesapkorumaSystemTrue) {
      case "ac": {
        const hesapkorumaSystemDate = db.fetch(`hesapkorumaDate_${interaction.guild.id}`);
        if (hesapkorumaSystem && hesapkorumaSystemDate) {
          const date = new EmbedBuilder()
            .setDescription(`<:carpi:1573710006044590201>  | Bu sistem <t:${parseInt(hesapkorumaSystemDate.date / 1000)}:R> önce açılmış!`);
          return await interaction.reply({ embeds: [date] }).catch(() => {});
        }

        db.set(`hesapkoruma_${interaction.guild.id}`, true);
        db.set(`hesapkorumaDate_${interaction.guild.id}`, { date: Date.now() });
        db.set(`hesapkoruma1_${interaction.guild.id}`, { channel: kanal4.id });
        return await interaction.reply({ content: "<a:onay_2:1572348789304332470>" + "  | Başarılı bir şekilde sistem açıldı!" }).catch(() => {});
      }

      case "kapat": {
        if (!hesapkorumaSystem) return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Bu sistem zaten kapalı?" }).catch(() => {});

        db.delete(`hesapkoruma_${interaction.guild.id}`);
        db.delete(`hesapkorumaDate_${interaction.guild.id}`);
        db.delete(`hesapkoruma1_${interaction.guild.id}`);
        return await interaction.reply({ content: "<a:onay_2:1572348789304332470>" + "  | Başarılı bir şekilde sistem kapatıldı!" }).catch(() => {});
      }
    }
  }
};
