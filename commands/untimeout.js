const { Client, EmbedBuilder, PermissionsBitField } = require("discord.js");
const db = require("croxydb");

module.exports = {
    name: "untimeout",
    description: "Belirtilen kullanıcısının susturmasını kaldırırsın!",
    options: [
        {
            type: 6,
            name: "kullanıcı",
            description: "Hangi üye'nin susturmasını kaldırmak istiyorsun?",
            required: true
        },
    ],
    type: 1,

    run: async (client, interaction) => {
        let data = db.get(`timeoutSistemi_${interaction.guild.id}`);
        if (!data) return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | **Timeout Sistemi** ayarlanmamış.", ephemeral: true }).catch(() => {});

        let yetkili = data.yetkili;
        let kanal = data.log;
        let channel = client.channels.cache.get(kanal);
        if (!channel) return await interaction.reply({ content: `<:carpi:1573710006044590201>  | **Timeout Sistemi** log kanalı bulunamadı.`, ephemeral: true }).catch(() => {});

        const uyeYetki = new EmbedBuilder()
            .setColor("Red")
            .setDescription(`<:carpi:1573710006044590201>  | Bu komutu kullanabilmek için <@&${yetkili}> rolüne sahip olmalısın!`);

        const botYetki = new EmbedBuilder()
            .setColor("Red")
            .setDescription("<:carpi:1573710006044590201>" + "  | Bunu yapabilmek için yeterli yetkiye sahip değilim.");

        const uyeBulunamadi = new EmbedBuilder()
            .setColor("Red")
            .setDescription("<:carpi:1573710006044590201>" + "  | Belirttiğin üyeyi bulamadım.");

        const pozisyon = new EmbedBuilder()
            .setColor("Red")
            .setDescription("<:carpi:1573710006044590201>" + "  | Kullanıcının rolü benim rolümden yüksek.");

        const pozisyon2 = new EmbedBuilder()
            .setColor("Red")
            .setDescription("<:carpi:1573710006044590201>" + "  | Kullanıcının rolü senin rolünden yüksek.");

        const sunucuSahibi = new EmbedBuilder()
            .setColor("Red")
            .setDescription("<:carpi:1573710006044590201>" + "  | Sunucu sahibini susturamazsın, nasıl kaldıracaksın?");

        const kendiniSusturma = new EmbedBuilder()
            .setColor("Red")
            .setDescription("<:carpi:1573710006044590201>" + "  | Kendi timeoutunu kaldıramazsın, zaten yok.");

        const botuSusturma = new EmbedBuilder()
            .setColor("Red")
            .setDescription("<:carpi:1573710006044590201>" + "  | Benim susturmam yok ki? Susturamazsınız zaten :call_me:");

        const hata = new EmbedBuilder()
            .setColor("Red")
            .setDescription("<:carpi:1573710006044590201>" + "  | Komutu kullanırken bir hata oluştu.");

        const kullanıcı = interaction.options.getMember("kullanıcı");

        // Yetki Kontrolleri
        if (!interaction.member.roles.cache.has(yetkili)) return await interaction.reply({ embeds: [uyeYetki], ephemeral: true }).catch(() => {});
        let me = interaction.guild.members.cache.get(client.user.id);
        if (!me.permissions.has(PermissionsBitField.Flags.ModerateMembers)) return await interaction.reply({ embeds: [botYetki], ephemeral: true }).catch(() => {});

        // Kullanıcı Kontrolü
        if (!kullanıcı) return await interaction.reply({ embeds: [uyeBulunamadi], ephemeral: true }).catch(() => {});
        if (interaction.guild.ownerId === kullanıcı.id) return await interaction.reply({ embeds: [sunucuSahibi], ephemeral: true }).catch(() => {});
        if (interaction.author.id === kullanıcı.id) return await interaction.reply({ embeds: [kendiniSusturma], ephemeral: true }).catch(() => {});
        if (client.user.id === kullanıcı.id) return await interaction.reply({ embeds: [botuSusturma], ephemeral: true }).catch(() => {});

        // Rol Pozisyonu Kontrolleri
        if (interaction.guild.ownerId !== interaction.author.id) {
            if (kullanıcı.roles.highest.position >= interaction.member.roles.highest.position) return await interaction.reply({ embeds: [pozisyon2], ephemeral: true }).catch(() => {});
        }

        if (kullanıcı.roles.highest.position >= me.roles.highest.position) return await interaction.reply({ embeds: [pozisyon], ephemeral: true }).catch(() => {});

        // Timeout Kaldırma İşlemi
        try {
            await kullanıcı.timeout(0);  // Timeout'u kaldırma işlemi
            const logMessage = new EmbedBuilder()
                .setColor("Green")
                .setTitle("<a:onay_2:1572348789304332470>" + "  | Bir Üye'nin Susturması Kaldırıldı!")
                .setDescription(`<@${interaction.user.id}> adlı yetkili, <@${kullanıcı.id}> adlı kişinin susturmasını kaldırdı!`)
                .setTimestamp()
                .setThumbnail(kullanıcı.avatarURL({ dynamic: true }));

            const basarili = new EmbedBuilder()
                .setColor("Green")
                .setDescription(`<a:onay_2:1572348789304332470>  | ${kullanıcı} adlı üyenin susturmasını başarıyla kaldırdım.`);

            channel.send({ embeds: [logMessage] }).catch((e) => { });
            return interaction.reply({ embeds: [basarili], ephemeral: true }).catch((e) => { });
        } catch (e) {
            return await interaction.reply({ embeds: [hata], ephemeral: true }).catch(() => {});
        }
    }
};
