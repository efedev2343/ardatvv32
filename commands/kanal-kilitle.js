const { Client, EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "kilitle",
  description: "Kanalı mesaj gönderilmesine kapatır veya açar.",
  type: 1,
  options: [
    {
      name: "durum",
      description: "Kanalın durumunu belirleyin.",
      type: 3, 
      required: true,
      choices: [
        {
          name: "Açık",
          value: "acik",
        },
        {
          name: "Kapalı",
          value: "kapali",
        },
      ],
    },
  ],

  run: async (client, interaction) => {
    try {
      // Kullanıcının yetkisini kontrol et
      if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
        return await interaction.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#FF0000")
              .setTitle("<:carpi:1573710006044590201>" + "  | Hata")
              .setDescription("Kanalları yönet yetkin yok!"),
          ],
          ephemeral: true,
        }).catch(() => {});
      }

      const durum = interaction.options.getString("durum");
      const channel = interaction.channel;

      // Kanal izinlerini kontrol et ve güncelle
      if (durum === "kapali") {
        if (!channel.permissionsFor(interaction.guild.id).has(PermissionsBitField.Flags.SendMessages)) {
          return await interaction.reply({
            embeds: [
              new EmbedBuilder()
                .setColor("#FFD700")
                .setTitle("<:kilit:1573706901051539476>" + " | Uyarı")
                .setDescription("Kanal zaten mesaj gönderimine kapalı!"),
            ],
            ephemeral: true,
          }).catch(() => {});
        }

        await channel.permissionOverwrites.edit(interaction.guild.id, {
          SendMessages: false,
        });

        return await interaction.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#00FF00")
              .setTitle("<a:onay_2:1572348789304332470>" + "  | Başarılı")
              .setDescription("Kanal başarıyla mesaj gönderimine kapatıldı!"),
          ],
        }).catch(() => {});
      } else if (durum === "acik") {
        if (channel.permissionsFor(interaction.guild.id).has(PermissionsBitField.Flags.SendMessages)) {
          return await interaction.reply({
            embeds: [
              new EmbedBuilder()
                .setColor("#FFD700")
                .setTitle("<a:onay_2:1572348789304332470>" + " | Uyarı")
                .setDescription("Kanal zaten mesaj gönderimine açık!"),
            ],
            ephemeral: true,
          }).catch(() => {});
        }

        await channel.permissionOverwrites.edit(interaction.guild.id, {
          SendMessages: true,
        });

        return await interaction.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#00FF00")
              .setTitle("<a:onay_2:1572348789304332470>" + "  | Başarılı")
              .setDescription("Kanal başarıyla mesaj gönderimine açıldı!"),
          ],
        }).catch(() => {});
      } else {
        return await interaction.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#FF0000")
              .setTitle("<:carpi:1573710006044590201>" + "  | Hata")
              .setDescription("Geçersiz bir durum belirttiniz!"),
          ],
          ephemeral: true,
        }).catch(() => {});
      }
    } catch (error) {
      console.error("Kanal durumu değiştirirken bir hata oluştu:", error);
      await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#FF0000")
            .setTitle("<:carpi:1573710006044590201>" + "  | Hata")
            .setDescription("Bir hata oluştu, lütfen daha sonra tekrar deneyin."),
        ],
        ephemeral: true,
      }).catch(() => {});
    }
  },
};