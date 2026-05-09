const { Client, GatewayIntentBits, Partials, Events } = require('discord.js');
const axios = require('axios');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages
    ],
    partials: [Partials.Channel]
});

const CHANNEL_ID = process.env.CHANNEL_ID || '1502348517866471506';

client.once(Events.ClientReady, (readyClient) => {
    console.log(`Bot online como ${readyClient.user.tag}`);
});

client.on('messageCreate', async (message) => {
    // Ignora mensagens de bots
    if (message.author.bot) return;

    // Verifica se a mensagem está no canal correto
    if (message.channel.id !== CHANNEL_ID) return;

    // Verifica se o comando é "key"
    if (message.content.toLowerCase() === 'key') {
        try {
            // Reação para mostrar que o bot está processando
            await message.react('⏳');

            // Chamada para a API do Lovable (Supabase Edge Function)
            const response = await axios.post(process.env.LOVABLE_API_URL, {}, {
                headers: {
                    'Authorization': `Bearer ${process.env.LOVABLE_API_SECRET}`,
                    'Content-Type': 'application/json'
                }
            });

            const { key } = response.data;

            if (key) {
                // Tenta enviar para o PV do usuário
                try {
                    await message.author.send(`Olá! Aqui está sua chave de membro: \`${key}\`\nUse-a no site para completar seu registro.`);
                    await message.react('✅');
                    console.log(`Chave enviada para ${message.author.tag}`);
                } catch (dmError) {
                    await message.reply('Não consegui te enviar mensagem no privado. Por favor, verifique se suas DMs estão abertas!');
                    await message.react('❌');
                }
            } else {
                throw new Error('Chave não recebida da API');
            }

        } catch (error) {
            console.error('Erro ao gerar chave:', error.response?.data || error.message);
            await message.reply('Houve um erro ao gerar sua chave. Tente novamente mais tarde.');
            await message.react('❌');
        }
    }
});

client.login(process.env.DISCORD_TOKEN);
