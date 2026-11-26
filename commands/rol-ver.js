const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const db = require("croxydb");

module.exports = {
    name: "rol-ver",
    description: 'Birine rol verir!',
    type: 1,
    options: [
        {
            name: "user",
            description: "Rolü verilecek kullanıcıyı seçin!",
            type: 6,
            required: true
        },
        {
            name: "rol",
            description: "Lütfen bir rol etiketleyin!",
            type: 8,
            required: true
        },
    ],
    run: async (client, interaction) => {

        // Kullanıcının "Rolleri Yönet" yetkisi olup olmadığını kontrol ediyoruz
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
            return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Rolleri Yönet Yetkiniz Yok!", ephemeral: true }).catch(() => {});
        }

        const rol = interaction.options.getRole('rol');
        const user = interaction.options.getMember('user');

        // Eğer kullanıcı veya rol geçerli değilse hata mesajı veriyoruz
        if (!rol || !user) {
            return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Geçerli bir kullanıcı veya rol seçin!", ephemeral: true }).catch(() => {});
        }

        const botRole = interaction.guild.members.cache.get(client.user.id).roles.highest;

        // Botun rolü, hedef rolün üzerinde olmalı
        if (rol.position >= botRole.position) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("<:carpi:1573710006044590201>" + "  | Bunu yapmak için rolüm yetersiz. Rolümü daha yukarı taşır mısın? " + "<:uye:1573466419541180436>" + "<:uye:1573466419541180436>");

            return await interaction.reply({ embeds: [embed], ephemeral: true }).catch(() => {});
        }

        try {
            // Hedef kullanıcıya rolü ekliyoruz
            await user.roles.add(rol);
            const embed = new EmbedBuilder()
                .setColor("Green")
                .setDescription(`<a:onay_2:1572348789304332470>  | Başarıyla ${user} kullanıcısına **${rol.name}** rolü verildi!`);

            await interaction.reply({ embeds: [embed] }).catch(() => {});

        } catch (error) {
            console.error('Rol verme sırasında bir hata oluştu:', error);
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("<:carpi:1573710006044590201>" + "  | Rol verme sırasında bir hata oluştu. Lütfen tekrar deneyin veya botun yetkilerini kontrol edin.");

            await interaction.reply({ embeds: [embed], ephemeral: true }).catch(() => {});
        }
    },
};
