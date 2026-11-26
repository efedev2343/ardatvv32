const { Client, EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
    name: "unban",
    description: "Kullanıcının yasağını kaldırır!",
    type: 1,
    options: [
        {
            name: "id",
            description: "Kullanıcı ID'sini girin!",
            type: 3, // String
            required: true
        },
    ],
    run: async (client, interaction) => {
        console.log(`Komut çalıştırıldı: /unban, Kullanıcı: ${interaction.user.tag}, Sunucu: ${interaction.guild.name}`);

        // Botun yetkisini kontrol et
        if (!interaction.guild.members.me.permissions.has(PermissionsBitField.Flags.BanMembers)) {
            console.log("Hata: Botun BanMembers yetkisi yok.");
            return await interaction.reply({ 
                content: "<:carpi:1573710006044590201>" + " | Botun üyeleri yasaklama yetkisi yok!", 
                ephemeral: true 
            }).catch(() => {});
        }

        // Kullanıcının yetkisini kontrol et
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
            console.log("Hata: Kullanıcının BanMembers yetkisi yok.");
            return await interaction.reply({ 
                content: "<:carpi:1573710006044590201>" + " | Üyeleri yasaklama yetkin yok!", 
                ephemeral: true 
            }).catch(() => {});
        }

        const userId = interaction.options.getString("id");
        console.log(`Girilen Kullanıcı ID: ${userId}`);

        // ID'nin geçerli bir formatta olduğunu kontrol et
        if (!/^\d{17,20}$/.test(userId)) {
            console.log("Hata: Geçersiz kullanıcı ID formatı.");
            return await interaction.reply({ 
                content: "<:carpi:1573710006044590201>" + " | Geçersiz kullanıcı ID formatı! Lütfen 17-20 haneli bir ID girin.", 
                ephemeral: true 
            }).catch(() => {});
        }

        try {
            // Ban kontrolü
            console.log(`Yasak kontrolü yapılıyor: ${userId}`);
            const ban = await interaction.guild.bans.fetch(userId).catch(() => null);

            if (!ban) {
                console.log(`Hata: Kullanıcı (${userId}) yasaklı değil.`);
                return await interaction.reply({ 
                    content: "<:carpi:1573710006044590201>" + " | Belirtilen ID'ye sahip kullanıcı yasaklı değil!", 
                    ephemeral: true 
                }).catch(() => {});
            }

            // Yasağı kaldır
            console.log(`Yasak kaldırılıyor: ${userId}`);
            await interaction.guild.members.unban(userId);

            const successEmbed = new EmbedBuilder()
                .setColor("Green")
                .setDescription(`<a:onay_2:1572348789304332470> | Başarıyla <@${userId}> adlı kullanıcının yasağını kaldırdım.`)

            console.log("Başarı embed'i gönderildi.");
            await interaction.reply({ embeds: [successEmbed] }).catch(() => {});

        } catch (error) {
            console.error("Hata Detayı:", error.message, error.stack);

            const errorEmbed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("<:carpi:1573710006044590201>" + " | Yasağı kaldırmaya çalışırken bir hata oluştu.")
                .setFooter({ text: `Hata: ${error.code === 10026 ? "Kullanıcı yasaklı değil veya geçersiz ID" : error.message}` });

            await interaction.reply({ embeds: [errorEmbed], ephemeral: true }).catch(() => {});
        }
    },
};