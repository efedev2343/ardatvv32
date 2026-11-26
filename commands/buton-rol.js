const { Client, EmbedBuilder, PermissionsBitField, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const db = require("croxydb");
const config = require("../config.json");

module.exports = {
  name: "buton-rol",
  description: "Rol alma sistemini ayarlarsın!",
  type: 1,
  options: [
    {
      name: "roller",
      description: "Lütfen birden fazla rol etiketle (Boşluklarla ayırın)!",
      type: 3,
      required: true
    }
  ],

  run: async (client, interaction) => {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
      return interaction.reply({ content: "<:carpi:1573710006044590201>" + " | Rolleri Yönet Yetkin Yok!", ephemeral: true }).catch(() => {});
    }

    const roller = interaction.options.getString('roller').split(' ');
    const botRole = interaction.guild.members.me.roles.highest;

    const invalidRoles = roller.filter(rolID => {
      const rol = interaction.guild.roles.cache.get(rolID.replace(/[<@&>]/g, ''));
      return rol && rol.position >= botRole.position;
    });

    if (invalidRoles.length > 0) {
      return interaction.reply({ 
        content: `<:carpi:1573710006044590201> | Bot, şu rolleri vermek için yeterli yetkiye sahip değil: ${invalidRoles.join(', ')}. Lütfen bot rolünü bu rollerden daha yükseğe taşıyın.`, 
        ephemeral: true 
      }).catch(() => {});
    }

    const modal = new ModalBuilder()
      .setCustomId('embedModal')
      .setTitle('Embed Mesajı Yazın');

    const embedInput = new TextInputBuilder()
      .setCustomId('embedInput')
      .setLabel('Embed Mesajı')
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true);

    const actionRow = new ActionRowBuilder().addComponents(embedInput);
    modal.addComponents(actionRow);

    interaction.showModal(modal).catch(() => {});

    const filter = (modalInteraction) => modalInteraction.customId === 'embedModal' && modalInteraction.user.id === interaction.user.id;
    interaction.awaitModalSubmit({ filter, time: 60000 })
      .then(async modalInteraction => {
        const yazı = modalInteraction.fields.getTextInputValue('embedInput');

        const embed = new EmbedBuilder()
          .setAuthor({
            name: `${config["bot-adi"]} - Buton Rol Al Sistemi`,
            iconURL: interaction.client.user.displayAvatarURL(),
          })
          .setDescription(yazı)
          .setColor(config.embedColor || "#5865F2")
          .setThumbnail(interaction.client.user.displayAvatarURL())
          .setFooter({
            text: `${config["bot-adi"]} • Buton Rol Al Sistemi`,
            iconURL: interaction.client.user.displayAvatarURL(),
          })
          .setTimestamp();

        const rows = [];
        let currentRow = new ActionRowBuilder();

        roller.forEach((rolID, index) => {
          const rol = interaction.guild.roles.cache.get(rolID.replace(/[<@&>]/g, ''));
          if (rol && rol.position < botRole.position) {
            currentRow.addComponents(
              new ButtonBuilder()
                .setLabel(rol.name)
                .setStyle(ButtonStyle.Primary)
                .setCustomId(`rol_${rol.id}`)
            );

            if ((index + 1) % 5 === 0 || (index + 1) === roller.length) {
              rows.push(currentRow);
              currentRow = new ActionRowBuilder();
            }
          }
        });

        if (currentRow.components.length > 0) {
          rows.push(currentRow);
        }

        await modalInteraction.reply({ embeds: [embed], components: rows });

        roller.forEach((rolID) => {
          const rol = interaction.guild.roles.cache.get(rolID.replace(/[<@&>]/g, ''));
          if (rol && rol.position < botRole.position) {
            db.set(`buton_rol${interaction.guild.id}_${rolID}`, rolID);
          }
        });
      })
      .catch(err => {
        console.error('Modal gönderimi zaman aşımına uğradı veya başarısız oldu:', err);
        interaction.followUp({ content: "<:carpi:1573710006044590201>" + " | Mesaj yazma işlemi sırasında bir hata oluştu veya işlem zaman aşımına uğradı.", ephemeral: true }).catch(() => {});
      });
  }
};

client.on('interactionCreate', async buttonInteraction => {
  if (!buttonInteraction.isButton()) return;
  const { customId } = buttonInteraction;

  if (customId.startsWith('rol_')) {
    const rolID = customId.split('_')[1];
    const rol = buttonInteraction.guild.roles.cache.get(rolID);
    if (!rol) return;

    const member = buttonInteraction.member;
    const botRole = buttonInteraction.guild.members.me.roles.highest;

    if (rol.position >= botRole.position) {
      return buttonInteraction.reply({ content: `<:carpi:1573710006044590201> | Bot, ${rol.name} rolünü vermek veya almak için yeterli yetkiye sahip değil.`, ephemeral: true });
    }

    try {
      if (member.roles.cache.has(rolID)) {
        await member.roles.remove(rolID);
        await buttonInteraction.reply({ content: `<:carpi:1573710006044590201> | ${rol.name} rolü kaldırıldı!`, ephemeral: true });
      } else {
        await member.roles.add(rolID);
        await buttonInteraction.reply({ content: `<a:onay_2:1572348789304332470> | ${rol.name} rolü verildi!`, ephemeral: true });
      }
    } catch (error) {
      console.error('Rol verme/alma işlemi sırasında hata:', error);
      await buttonInteraction.reply({ content: `<:carpi:1573710006044590201> | Rol işlemi sırasında bir hata oluştu.`, ephemeral: true });
    }
  }
});