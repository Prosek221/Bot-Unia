require("dotenv").config();

const {
    REST,
    Routes
} = require("discord.js");

const fs = require("fs");
const path = require("path");

const commands = [];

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
WCZYTYWANIE AKTUALNYCH KOMEND
============================================================
*/

for (const file of commandFiles) {

    const command =
        require(
            path.join(
                commandsPath,
                file
            )
        );

    if (
        command.data &&
        command.execute
    ) {

        commands.push(
            command.data.toJSON()
        );

        console.log(
            `📦 Dodano: /${command.data.name}`
        );
    }
}

/*
============================================================
REST
============================================================
*/

const rest =
    new REST({
        version: "10"
    }).setToken(
        process.env.DISCORD_TOKEN
    );

/*
============================================================
REJESTRACJA
============================================================
*/

(async () => {

    try {

        console.log("");
        console.log(
            `🔄 Rejestrowanie ${commands.length} aktualnych komend...`
        );

        /*
        --------------------------------------------------------
        ID APLIKACJI I SERWERA Z .ENV
        --------------------------------------------------------
        */

        const clientId =
            process.env.CLIENT_ID;

        const guildId =
            process.env.GUILD_ID;

        if (!clientId) {

            throw new Error(
                "Brakuje CLIENT_ID w pliku .env"
            );
        }

        if (!guildId) {

            throw new Error(
                "Brakuje GUILD_ID w pliku .env"
            );
        }

        /*
        --------------------------------------------------------
        NADPISANIE KOMEND
        --------------------------------------------------------

        Discord zastąpi wszystkie stare komendy
        tymi znajdującymi się w folderze commands.
        --------------------------------------------------------
        */

        await rest.put(

            Routes.applicationGuildCommands(
                clientId,
                guildId
            ),

            {
                body: commands
            }
        );

        console.log("");
        console.log(
            "================================"
        );

        console.log(
            "✅ KOMENDY ZOSTAŁY ZAKTUALIZOWANE"
        );

        console.log(
            `📦 Liczba komend: ${commands.length}`
        );

        console.log(
            "🗑️ Stare komendy zostały usunięte."
        );

        console.log(
            "================================"
        );

    } catch (error) {

        console.error("");
        console.error(
            "❌ Błąd rejestrowania komend:"
        );

        console.error(error);
    }

})();