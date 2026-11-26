const { Client, EmbedBuilder, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const db = require("croxydb");

module.exports = {
    name: "dogrulukcesaret",
    description: "Doğruluk Cesaret Oyunu Başlatır.",
    type: 1,
    run: async (client, interaction) => {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
            return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Bu komutu kullanma yetkiniz yok!", ephemeral: true }).catch(() => {});
        }

        const startEmbed = new EmbedBuilder()
            .setTitle("<:oyun:1573710158490767503>" + " Doğruluk Cesaret Oyunu " + "<:oyun:1573710158490767503>")
            .setDescription("Oyun 10 Saniye İçinde Başlıyor...\n\nNasıl Oynanır?\n• Bu oyunu bilmeyen bence Discord'u kapatıp hava almaya çıksın.\n• Her neyse, katılımcılar aşağıdaki <a:bildirim:1573708365920469072> tepkisine tıklasın.\n\n**Not: Oyunun başlaması için en az iki oyuncu gereklidir.**")
            .setColor("Random")
            .setTimestamp();

        const startMessage = await interaction.reply({ embeds: [startEmbed], fetchReply: true });

        await startMessage.react("<a:bildirim:1573708365920469072>");

        const filter = (reaction, user) => reaction.emoji.name === "bildirim" && !user.bot;
        const collector = startMessage.createReactionCollector({ filter, time: 10000 });

        collector.on('end', async collected => {
            const players = collected.first().users.cache.filter(user => !user.bot);

            if (players.size < 2) {
                const notEnoughPlayersEmbed = new EmbedBuilder()
                    .setTitle("<:carpi:1573710006044590201>" + "  Yetersiz Katılımcı")
                    .setDescription("Bu oyun en az 2 kişi ile oynanabilir.")
                    .setColor("Random")
                    .setTimestamp();
                return await interaction.followUp({ embeds: [notEnoughPlayersEmbed] }).catch(() => {});
            }

            const playerIds = players.map(user => user.id);

            const spinningEmbed = new EmbedBuilder()
                .setTitle("Şişe Çevriliyor...")
                .setColor("Random")
                .setTimestamp();
            await interaction.followUp({ embeds: [spinningEmbed] }).catch(() => {});

            setTimeout(async () => {
                const randomPlayerIndex = Math.floor(Math.random() * playerIds.length);
                const selectedPlayer = playerIds[randomPlayerIndex];

                db.set(`selectedPlayer_${interaction.guild.id}`, selectedPlayer);

                const truthOrDareEmbed = new EmbedBuilder()
                    .setTitle("Doğruluk mu Cesaret mi?")
                    .setDescription(`<@${selectedPlayer}>, seçimini yap!`)
                    .setColor("Random")
                    .setTimestamp();

                const truthButton = new ButtonBuilder()
                    .setCustomId('truth')
                    .setLabel('Doğruluk')
                    .setStyle(ButtonStyle.Primary);

                const dareButton = new ButtonBuilder()
                    .setCustomId('dare')
                    .setLabel('Cesaret')
                    .setStyle(ButtonStyle.Danger);

                const row = new ActionRowBuilder()
                    .addComponents(truthButton, dareButton);

                await interaction.followUp({ embeds: [truthOrDareEmbed], components: [row] }).catch(() => {});
            }, 10000);
        });
    }
};
