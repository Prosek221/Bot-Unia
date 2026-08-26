require("dotenv").config();

const {
    Client,
    GatewayIntentBits,
    Collection
} = require("discord.js");

const fs = require("fs");
const path = require("path");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.commands = new Collection();

const commandsPath =
    path.join(__dirname, "commands");

const commandFiles =
    fs
        .readdirSync(commandsPath)
        .filter(file =>
            file.endsWith(".js")
        );

/*
============================================================
ŁADOWANIE KOMEND
============================================================
*/

for (const file of commandFiles) {

    const filePath =
        path.join(
            commandsPath,
            file
        );

    try {

        const command =
            require(filePath);

        if (
            command.data &&
            command.execute
        ) {

            client.commands.set(
                command.data.name,
                command
            );

            console.log(
                `✅ Załadowano /${command.data.name}`
            );

        } else {

            console.log(
                `⚠️ Pominięto ${file}`
            );
        }

    } catch (error) {

        console.error(
            `❌ Błąd ładowania ${file}:`
        );

        console.error(error);
    }
}

/*
============================================================
BOT GOTOWY
============================================================
*/

client.once("ready", () => {

    console.log("");
    console.log(
        "================================"
    );

    console.log(
        `🤖 Bot: ${client.user.tag}`
    );

    console.log(
        `📦 Komend: ${client.commands.size}`
    );

    console.log(
        "================================"
    );

    console.log("");
});

/*
============================================================
INTERAKCJE
============================================================
*/

client.on(
    "interactionCreate",
    async interaction => {

        try {

            /*
            ====================================================
            REKRUTACJE
            ====================================================
            */

            const rekrutacje =
                client.commands.get(
                    "rekrutacja"
                );

            if (
                rekrutacje &&
                typeof rekrutacje.handleInteraction ===
                    "function"
            ) {

                await rekrutacje.handleInteraction(
                    interaction
                );

                /*
                Jeśli kliknięto przycisk/menu,
                kończymy tutaj.
                */

                if (
                    interaction.isButton() ||
                    interaction.isStringSelectMenu()
                ) {

                    /*
                    UWAGA:
                    Nie robimy return dla każdego przycisku,
                    jeśli nie był obsługiwany przez rekrutację.

                    Dlatego sprawdzamy customId.
                    */

                    const customId =
                        interaction.customId || "";

                    if (
                        customId.startsWith(
                            "rekrutacja_"
                        )
                    ) {

                        return;
                    }
                }
            }

            /*
            ====================================================
            TICKETY
            ====================================================
            */

            const tickety =
                client.commands.get(
                    "ticket"
                );

            if (
                tickety &&
                typeof tickety.handleInteraction ===
                    "function"
            ) {

                await tickety.handleInteraction(
                    interaction
                );

                /*
                Jeśli to przycisk ticketu,
                nie wykonujemy dalej slash command.
                */

                if (
                    interaction.isButton()
                ) {

                    const customId =
                        interaction.customId || "";

                    if (
                        customId ===
                            "ticket_open" ||

                        customId.startsWith(
                            "ticket_close:"
                        )
                    ) {

                        return;
                    }
                }
            }

            /*
            ====================================================
            SLASH COMMANDS
            ====================================================
            */

            if (
                !interaction.isChatInputCommand()
            ) {

                return;
            }

            const command =
                client.commands.get(
                    interaction.commandName
                );

            if (!command) {

                return;
            }

            await command.execute(
                interaction
            );

        } catch (error) {

            console.error(
                "❌ Błąd interaction:",
                error
            );

            try {

                if (
                    interaction.replied ||
                    interaction.deferred
                ) {

                    await interaction.followUp({

                        content:
                            "❌ Wystąpił błąd.",

                        ephemeral: true
                    });

                } else {

                    await interaction.reply({

                        content:
                            "❌ Wystąpił błąd.",

                        ephemeral: true
                    });
                }

            } catch {}
        }
    }
);

/*
============================================================
LOGOWANIE
============================================================
*/

client.login(
    process.env.DISCORD_TOKEN
);