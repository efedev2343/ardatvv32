const { EmbedBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle } = require("discord.js");
const { DiscordBanners } = require("discord-banners");
const config = require("../config.json");
const guvenliURL = (v) => (typeof v === "string" && /^https?:\/\/[^\s]+$/i.test(v.trim()) ? v.trim() : null);

module.exports = {
    name: "banner",
    description: "Kullanıcının banner'ını şık ve kullanıcı dostu şekilde gösterir.",
    type: 1,
    options: [
        {
            name: "kullanıcı",
            description: "Banner'ını görüntülemek istediğin kullanıcıyı seç.",
            type: 6,
            required: true,
        },
    ],
    run: async (client, interaction) => {
        const target = interaction.options.getUser("kullanıcı");
        const discordBanners = new DiscordBanners(client);
        let bannerURL;
        let hasBanner = true;

        try {
            bannerURL = await discordBanners.getBanner(target.id, { dynamic: true });

         
            if (!bannerURL || bannerURL.startsWith('#')) {
                hasBanner = false;
                bannerURL = "https://rudsdev.xyz/api/banner?renk=5865F2&style=soft";
            }
        } catch (error) {
            console.error("Banner alınırken hata:", error.message || error);
            hasBanner = false;
            bannerURL = "https://rudsdev.xyz/api/banner?renk=5865F2&style=soft";
        }

        const embed = new EmbedBuilder()
            .setColor(hasBanner ? 0x5865F2 : 0xED4245)
            .setAuthor({
                name: `${target.username} için özel bir vitrin`,
                iconURL: target.displayAvatarURL({ dynamic: true }),
            })
            .setTitle(hasBanner ? ["<:oyun:1573710158490767503>" + " Muhteşem bir banner keşfettik!"] : "📰" + " Henüz bir banner yok!")
            .setDescription(
                hasBanner
                    ? `<:oyun:1573710158490767503> **${target.username}**, senin banner'ın gerçekten etkileyici görünüyor! Aşağıda detaylıca inceleyebilirsin.`
                    : `<:oyun:1573710158490767503> **${target.username}**, şu anda özel bir banner'ın yok ama merak etme, senin yerini dolduracak hoş bir görsel hazırladık!`
            )
            .setImage(bannerURL)
            .addFields(
                {
                    name: "<:uye:1573466419541180436>" + " Kullanıcı",
                    value: `<@${target.id}> (\`${target.tag}\`)`,
                    inline: true,
                },
                {
                    name: "🧩" + " Kullanıcı ID",
                    value: `\`${target.id}\``,
                    inline: true,
                }
            )
            .setThumbnail(target.displayAvatarURL({ dynamic: true }))
            .setFooter({
                text: `Komutu kullanan: ${interaction.user.tag}`,
                iconURL: interaction.user.displayAvatarURL({ dynamic: true }),
            })
            .setTimestamp();

        const buttons = new ActionRowBuilder();
        const guvenliBanner = guvenliURL(bannerURL);
        const guvenliDestek = guvenliURL(config["desteksunucu"]);

        if (guvenliBanner) {
            buttons.addComponents(
                new ButtonBuilder()
                    .setStyle(ButtonStyle.Link)
                    .setURL(guvenliBanner)
                    .setLabel("📰" + " Banner'ı Gör / İndir")
            );
        }
        if (guvenliDestek) {
            buttons.addComponents(
                new ButtonBuilder()
                    .setStyle(ButtonStyle.Link)
                    .setURL(guvenliDestek)
                    .setLabel("📰" + " Destek Sunucusu")
            );
        }

        return await interaction.reply({
            embeds: [embed],
            components: [buttons],
        }).catch(() => {});
    },
};