const { PermissionsBitField } = require("discord.js");
const db = require("croxydb")
const { EmbedBuilder } = require("discord.js");

module.exports = {
    name:"medya-kanalı-kapat",
    description: ' Görsel engel sistemini kapatırsın!',
    type:1,
    options: [],
  run: async(client, interaction) => {

    if(!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) return await interaction.reply({content: "<:carpi:1573710006044590201>" + "  | Kanalları Yönet Yetkin Yok!", ephemeral: true}).catch(() => {})
   db.delete(`görselengel.${interaction.guild.id}`);

const embed = new EmbedBuilder()
  .setColor("Random")
  .setDescription(`<a:onay_2:1572348789304332470>  | Görsel Engel başarıyla kapatıldı!`);

await interaction.reply({ embeds: [embed] }).catch(() => {});
},
};