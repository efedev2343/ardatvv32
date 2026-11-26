const { Client, EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "yavaş-mod",
  description: "Kanalın Yavaş Modunu Ayarlarsın!",
  type: 1,
  options: [
    {
        name:"saniye",
        description:"Yavaş Modu Kaç Saniye Yapıcaksın?",
        type:3,
        required:true
    },
   
   
    
],

  run: async(client, interaction) => {
    const ms = require('rhino-ms')
    if(!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) return await interaction.reply({content: "<:carpi:1573710006044590201>" + "  | Kanalları Yönet Yetkin Yok!", ephemeral: true}).catch(() => {})


    const zaman = interaction.options.getString('saniye')
    if (zaman < 0 || zaman > 21600) return await interaction.reply("<:carpi:1573710006044590201>" + "  | Süre limiti maksimum **6** saat olabilir.").catch(() => {})
    const slowmode = Math.floor(zaman)
    interaction.channel.setRateLimitPerUser(slowmode)

   await interaction.reply(`<a:onay_2:1572348789304332470>  | Yazma süre limiti **${zaman}** saniye olarak ayarlanmıştır.`).catch(() => {})


  }

};
