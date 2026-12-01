**WatchStats** is a free and open source statistics app for Jellyfin and Emby, built as a fork of [Jellystat](https://github.com/CyferShepard/Jellystat).

## About this fork

Upstream Jellystat has gone months without updates and its UI was showing its age. WatchStats keeps Jellystat's proven backend (same API, database and migrations, so an existing Jellystat database works as-is) and replaces the whole web UI:

- Rewritten from scratch in **React + TypeScript + Vite + Tailwind CSS**, replacing the mixed Bootstrap/MUI frontend
- Modern dashboard layout with a collapsible sidebar and a mobile-friendly drawer
- **Dark and light themes** (or follow the system)
- Live sessions with real-time progress, transcode details and ETA
- Server-paginated activity history with search, filters, grouped plays, bulk delete, stream details and IP geolocation
- New statistics page with KPIs, per-library trends, weekday/hour breakdowns and chart/table views
- Settings reorganised into tabs (General, Tasks, Activity Monitor, Libraries, Backups, API Keys, Logs) with live task progress
- Translations: English, **Português (Brasil)**, Español, Français, Deutsch, Italiano, Català, Polski and 简体中文

Next on the roadmap is the backend: performance, validation and security improvements.

## Features

- Session monitoring and logging
- Statistics for all libraries and users
- Watch history and activity timeline
- User overview and activity
- Watch statistics and trends
- Backup and restore data
- Auto sync library items
- Jellyfin Playback Reporting plugin integration

## Environmental Variables

| Env                                 | Default   | Example                         | Description                                                                                                                                                                                                                                                                                           |
| ----------------------------------- | --------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POSTGRES_USER `REQUIRED`            | `null`    | `postgres`                      | Username that will be used in postgres database                                                                                                                                                                                                                                                       |
| POSTGRES_PASSWORD `REQUIRED`        | `null`    | `postgres`                      | Password that will be used in postgres database                                                                                                                                                                                                                                                       |
| POSTGRES_IP `REQUIRED`              | `null`    | `jellystat-db` or `192.168.0.5` | Hostname/IP of postgres instance                                                                                                                                                                                                                                                                      |
| POSTGRES_PORT `REQUIRED`            | `null`    | `5432`                          | Port Postgres is running on                                                                                                                                                                                                                                                                           |
| POSTGRES_SSL_ENABLED                | `null`    | `true`                          | Enable SSL connections to Postgres                                                                                                                                                                                                                                                                    |
| POSTGRES_SSL_REJECT_UNAUTHORIZED    | `null`    | `false`                         | Verify Postgres SSL certificates when POSTGRES_SSL_ENABLED=true                                                                                                                                                                                                                                       |
| JS_LISTEN_IP                        | `0.0.0.0` | `0.0.0.0` or `::`               | Enable listening on specific IP or `::` for IPv6                                                                                                                                                                                                                                                      |
| JWT_SECRET `REQUIRED`               | `null`    | `my-secret-jwt-key`             | JWT Key to be used to encrypt JWT tokens for authentication                                                                                                                                                                                                                                           |
| TZ `REQUIRED`                       | `null`    | `Etc/UTC`                       | Server timezone (Can be found at https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List)                                                                                                                                                                                                   |
| JS_BASE_URL                         | `/`       | `/`                             | Base url                                                                                                                                                                                                                                                                                              |
| JS_USER                             | `null`    | `User`                          | Master Override User in case username or password used during setup is forgotten (Both `JS_USER` and `JS_PASSWORD` required to work)                                                                                                                                                                  |
| JS_PASSWORD                         | `null`    | `Password`                      | Master Override Password in case username or password used during setup is forgotten (Both `JS_USER` and `JS_PASSWORD` required to work)                                                                                                                                                              |
| POSTGRES_DB                         | `jfstat`  | `jfstat`                        | Name of postgres database                                                                                                                                                                                                                                                                             |
| REJECT_SELF_SIGNED_CERTIFICATES     | `true`    | `false`                         | Allow or deny self signed SSL certificates                                                                                                                                                                                                                                                            |
| JS_GEOLITE_ACCOUNT_ID               | `null`    | `123456`                        | maxmind.com user id to be used for Geolocating IP Addresses (Can be found at https://www.maxmind.com/en/accounts/current/edit)                                                                                                                                                                        |
| JS_GEOLITE_LICENSE_KEY              | `null`    | `ASDWdaSdawe2sd186`             | License key you need to generate on maxmind to use their services                                                                                                                                                                                                                                     |
| MINIMUM_SECONDS_TO_INCLUDE_PLAYBACK | `1`       | `10`                            | The minimum time (in seconds) to include a playback record, which can be used to exclude short playbacks                                                                                                                                                                                              |
| IS_EMBY_API                         | `false`   | `true`                          | Set to true if using Emby instead of Jellyfin                                                                                                                                                                                                                                                         |
| JF_USE_WEBSOCKETS                   | `true`    | `false`                         | Enables using Jellyfins websocket connection for session data (No effect on Emby)                                                                                                                                                                                                                     |
| JS_USE_EXTERNAL_HOST                | `false`   | `true`                          | Prioritises using External host value for some internal communications and processes                                                                                                                                                                                                                  |
| NEW_WATCH_EVENT_THRESHOLD_HOURS     | 1         | 1-12                            | This value sets the max time between watch sessions to determine if a watch is a new session or should be added onto the last session thats happened within this threshold. EG last watch within the last 1 hour. After 1 hour, a new session for the same item will be considered a new watch event. |

## Getting Started with Development

- Clone the project from git
- Set your env variables before starting the server (Variable names as per [Environmental Variables](#environmental-variables) above).
- Run `npm install` to install necessary packages (this also installs the web UI dependencies in `web/`)
- Run `npm run build` to build the web UI into `dist/`, which the backend serves
- Run `npm run start-server` to only run the backend nodejs server (port 3000)
- Run `npm run start-client` to only run the web UI dev server (port 3001, proxies API calls to port 3000; set `WS_BACKEND` to point it elsewhere)
- Run `npm run start-dev` to run both backend and web UI with hot reload
- Run `npm run lint` / `npm run typecheck` to check the web UI

The web UI lives in [`web/`](web) (React + TypeScript + Vite + Tailwind). See [`web/CONVENTIONS.md`](web/CONVENTIONS.md) before contributing to it.

### Running with Docker

Build the image from this repository and use it in place of the Jellystat image in your compose file (the database and environment variables are the same):

```bash
docker build -t watchstats:local .
```

```yaml
services:
  jellystat:
    image: watchstats:local
```

Migrating from Jellystat needs no data migration: point WatchStats at the same Postgres database and backup volume.

### Environment variables from files (Docker secrets)

You can set any environment variable from a file by using the prefix `FILE__`

As an example:

```yaml
jellystat:
  environment:
    FILE__MYVAR: /run/secrets/MYSECRETFILE
```

Will set the environment variable `MYVAR` based on the contents of the `/run/secrets/MYSECRETFILE` file. see [docker secrets](https://docs.docker.com/compose/use-secrets/) for more info.

## Screenshots

<img src="./screenshots/home.png" alt="Home">
<img src="./screenshots/activity.png" alt="Activity">
<img src="./screenshots/statistics.png" alt="Statistics">
<img src="./screenshots/statistics-light.png" alt="Statistics (light theme)">
<img src="./screenshots/user.png" alt="User details">
<img src="./screenshots/settings.png" alt="Settings">
<img src="./screenshots/home-mobile.png" alt="Home on mobile" width="320">

_Screenshots use sample data._

## Support

- Bug reports and feature requests: [GitHub Issues](https://github.com/Thiteago/WatchStats/issues)
- Original project: [Jellystat](https://github.com/CyferShepard/Jellystat)

## API Documentation

Swagger Documentation can be found at `/swagger` endpoint
