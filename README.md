# MS-Money-Clone

An independent Windows x64 personal finance app based on [Monize 1.22.0](https://github.com/kenlasko/monize). It runs an Electron desktop window, a local API and a bundled PostgreSQL database. The desktop edition runs without Docker.

## Windows preview

The initial build is unsigned and has not been run on Windows. Test with sample data first. Keep a separate backup of any files you plan to import.

The installer creates Start Menu and desktop shortcuts. The default data folder is `%LOCALAPPDATA%\MS-Money-Clone`. Uninstalling the application leaves that folder in place. Automatic updates from upstream are disabled.

## Source and development

- [Desktop shell](Monize/desktop) starts and stops the local services.
- [Frontend](Monize/frontend) contains the Next.js interface.
- [Backend](Monize/backend) contains the NestJS API and import logic.
- [Database](Monize/database) contains the schema and migrations.
- [Build notes](README.txt) describe the custom Windows packaging process.

For a separate local development instance, start Docker Desktop and run `Start Monize.cmd` inside the Monize folder. The web app uses [localhost:3001](http://localhost:3001). Run `Stop Monize.cmd` to stop it. This instance uses its own database.

Keep credentials, backups, account exports and real financial records out of commits and public issues.

## Attribution

Based on the work of the Monize contributors. Changes include the desktop identity, data folder, update behavior, interface labels and installer. This project is independent of Microsoft. See the [GNU Affero General Public License v3](LICENSE).
