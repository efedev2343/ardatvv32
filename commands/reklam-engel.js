const { Client, EmbedBuilder, PermissionsBitField } = require("discord.js");
const db = require("croxydb")
module.exports = {
  name: "reklam-engel",
  description: " Reklam Engel Sistemini Açıp Kapatırsın!",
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

  run: async(client, interaction) => {
    const { user, guild, options } = interaction;
    if(!interaction.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) return await interaction.reply({content: "<:carpi:1573710006044590201>" + "  | Rolleri Yönet Yetkin Yok!", ephemeral: true}).catch(() => {})
 
    const reklamEngelSystemTrue = options.getString("seçenek");
    const reklamEngelSystem = db.fetch(`reklamengel_${interaction.guild.id}`)

    switch(reklamEngelSystemTrue) {
      case "ac": {
                const reklamEngelSystem = db.fetch(`reklamengel_${interaction.guild.id}`)
        const reklamEngelSystemDate = db.fetch(`reklamengelDate_${interaction.guild.id}`)
        
        if (reklamEngelSystem && reklamEngelSystemDate) {
            const date = new EmbedBuilder()
            .setDescription(`<:carpi:1573710006044590201>  | Bu sistem <t:${parseInt(reklamEngelSystemDate.date / 1000)}:R> önce açılmış!`)
            .setColor("Red")

        return await interaction.reply({ embeds: [date] }).catch(() => {})
        }
  
        db.set(`reklamengel_${interaction.guild.id}`, true)
		db.set(`reklamengelDate_${interaction.guild.id}`, { date: Date.now() })
        const embed = new EmbedBuilder()
        .setDescription(`<:reklam:1573706753579946159> <a:onay_2:1572348789304332470>  | Başarılı bir şekilde sistem açıldı!`)
        .setColor("Green")

        return await interaction.reply({ embeds: [embed] }).catch(() => {});
      }
  
      case "kapat": {
        if(!reklamEngelSystem) return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Bu sistem zaten kapalı?" }).catch(() => {});
  
        db.delete(`reklamengel_${interaction.guild.id}`)
		db.delete(`reklamengelDate_${interaction.guild.id}`)
        const embed = new EmbedBuilder()
        .setDescription(`<:reklam:1573706753579946159> <:carpi:1573710006044590201>  | Başarılı bir şekilde sistem kapatıldı!`)
        .setColor("Green")

        return await interaction.reply({ embeds: [embed] }).catch(() => {});
      }
    }

  }

};