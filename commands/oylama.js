const { EmbedBuilder, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "oylama",
  description: "Oylama yaparsınız.",
  type: 1,
  options: [
    {
      name: "süre",
      description: "Oylama süresini girin (örneğin: 1m, 1h, 1d)",
      type: 3,
      required: true,
    },
  ],
  run: async (client, interaction) => {
    
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageNicknames)) {
      return interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Yetkiniz yok!", ephemeral: true }).catch(() => {});
    }

   
    const süre = interaction.options.getString('süre');
    const süreMs = parseDuration(süre);
    if (!süreMs) {
      return interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Geçersiz süre formatı! Lütfen doğru bir süre girin (örneğin: 1m, 1h, 1d).", ephemeral: true }).catch(() => {});
    }

    const modal = new ModalBuilder()
      .setCustomId('oylamaModal')
      .setTitle('Oylama Metnini Girin');

    const oylamaMetni = new TextInputBuilder()
      .setCustomId('oylamaMetni')
      .setLabel('Oylama Metni')
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true);

    const firstActionRow = new ActionRowBuilder().addComponents(oylamaMetni);
    modal.addComponents(firstActionRow);
    interaction.showModal(modal).catch(() => {});

    const filter = i => i.customId === 'oylamaModal' && i.user.id === interaction.user.id;
    interaction.awaitModalSubmit({ filter, time: 60000 })
      .then(async modalInteraction => {
        const oylamaMetni = modalInteraction.fields.getTextInputValue('oylamaMetni');

        const row = new ActionRowBuilder()
          .addComponents(
            new ButtonBuilder()
              .setStyle(ButtonStyle.Success)
              .setLabel("(0) Evet")
              .setEmoji("<a:onay_2:1572348789304332470>")
              .setCustomId("evetoylama"),
            new ButtonBuilder()
              .setStyle(ButtonStyle.Danger)
              .setLabel("(0) Hayır")
              .setEmoji("<:carpi:1573710006044590201>")
              .setCustomId("hayıroylama")
          );

        const embed = new EmbedBuilder()
          .setTitle("Oylama!")
          .setDescription(`## ${oylamaMetni}`)
          .addFields(
            { name: 'Evet Oy ver', value: `> Evet oyu vermek için **Evet** butonuna tıklayın.`, inline: false },
            { name: 'Hayır Oy ver', value: `> Hayır oyu vermek için **Hayır** butonuna tıklayın.`, inline: false }
          )
          .setColor("Random");

       
        const msg = await modalInteraction.reply({ embeds: [embed], components: [row], fetchReply: true });

       
        const bitişZamanı = Date.now() + süreMs;
        db.set(`oylama_${msg.id}`, {
          evet: 0,
          hayir: 0,
          mesaj: msg.id,
          kanal: msg.channel.id,
          bitis: bitişZamanı,
          oylar: {} 
        });

      
        checkOylamaSüresi(client, msg.id);

        
        const collector = msg.createMessageComponentCollector({ filter: i => i.customId.endsWith('oylama'), time: süreMs });

        collector.on('collect', async i => {
          const oylamaData = db.get(`oylama_${msg.id}`);
          if (!oylamaData) return;

          const userVotes = oylamaData.oylar[i.user.id] || {};

    
          if (i.customId === 'evetoylama') {
            if (userVotes.evet) {
              oylamaData.evet -= 1;
              delete oylamaData.oylar[i.user.id].evet;
            } else {
              oylamaData.evet += 1;
              oylamaData.oylar[i.user.id] = { evet: true };
              if (userVotes.hayir) {
                oylamaData.hayir -= 1;
                delete oylamaData.oylar[i.user.id].hayir;
              }
            }
          } else if (i.customId === 'hayıroylama') {
            if (userVotes.hayir) {
              oylamaData.hayir -= 1;
              delete oylamaData.oylar[i.user.id].hayir;
            } else {
              oylamaData.hayir += 1;
              oylamaData.oylar[i.user.id] = { hayir: true };
              if (userVotes.evet) {
                oylamaData.evet -= 1;
                delete oylamaData.oylar[i.user.id].evet;
              }
            }
          }

          db.set(`oylama_${msg.id}`, oylamaData);

       
          const newRow = new ActionRowBuilder()
            .addComponents(
              new ButtonBuilder()
                .setStyle(ButtonStyle.Success)
                .setLabel(`(${oylamaData.evet}) Evet`)
                .setEmoji("<a:onay_2:1572348789304332470>")
                .setCustomId("evetoylama"),
              new ButtonBuilder()
                .setStyle(ButtonStyle.Danger)
                .setLabel(`(${oylamaData.hayir}) Hayır`)
                .setEmoji("<:carpi:1573710006044590201>")
                .setCustomId("hayıroylama")
            );

          i.update({ components: [newRow] }).catch(() => {});
        });

        collector.on('end', collected => {
          finishOylama(client, msg.id);
        });
      })
      .catch(err => {
        console.error('Modal gönderimi zaman aşımına uğradı veya başarısız oldu:', err);
        interaction.followUp({ content: "<:carpi:1573710006044590201>" + "  | Mesaj yazma işlemi sırasında bir hata oluştu veya işlem zaman aşımına uğradı.", ephemeral: true }).catch(() => {});
      });
  },
};

function parseDuration(duration) {
  const units = {
    s: 1000,
    m: 60000,
    h: 3600000,
    d: 86400000,
  };
  const match = duration.match(/^(\d+)([smhd])$/);
  return match ? parseInt(match[1]) * units[match[2]] : null;
}

function checkOylamaSüresi(client, msgId) {
  const oylamaData = db.get(`oylama_${msgId}`);
  if (!oylamaData) return;

  const kalanSüre = oylamaData.bitis - Date.now();
  if (kalanSüre <= 0) {
    finishOylama(client, msgId);
  } else {
    setTimeout(() => finishOylama(client, msgId), kalanSüre);
  }
}

async function finishOylama(client, msgId) {
  const oylamaData = db.get(`oylama_${msgId}`);
  if (!oylamaData) return;

  const channel = await client.channels.fetch(oylamaData.kanal);
  const msg = await channel.messages.fetch(oylamaData.mesaj);

  const resultEmbed = new EmbedBuilder()
    .setTitle("Oylama Sona Erdi!")
    .setDescription(`${msg.embeds[0].description}`)
    .addFields(
      { name: 'Evet Oyları', value: `${oylamaData.evet}`, inline: true },
      { name: 'Hayır Oyları', value: `${oylamaData.hayir}`, inline: true }
    )
    .setColor("Random");

  await msg.edit({ embeds: [resultEmbed], components: [] });
  db.delete(`oylama_${msgId}`);
}