const { PermissionsBitField, EmbedBuilder } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "medya-kanalı",
  description: "Görsel engel sistemini ayarlarsın!",
  type: 1,
  options: [
    {
      name: "kanal",
      description: "Görsel engel kanalını ayarlarsın!",
      type: 7,
      required: true,
      channel_types: [0], // Sadece metin kanalları
    },
  ],
  run: async (client, interaction) => {
    // Yetki kontrolü
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + "  | Kanalları Yönet Yetkin Yok!",
        ephemeral: true,
      }).catch(() => {});
    }

    const kanal = interaction.options.getChannel("kanal");

    // Kanal metin kanalı mı kontrol et
    if (kanal.type !== 0) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + "  | Lütfen bir metin kanalı seçin!",
        ephemeral: true,
      }).catch(() => {});
    }

    // Kanalı veritabanına kaydet
    db.set(`görselengel_${interaction.guild.id}`, kanal.id);

    const embed = new EmbedBuilder()
      .setColor("Random")
      .setDescription(`<a:onay_2:1572348789304332470>  | <#${kanal.id}> kanalında sadece resim ve GIF paylaşımlarına izin verilecek, diğer içerikler silinecek!`);

    await interaction.reply({ embeds: [embed] }).catch(() => {});
  },
};