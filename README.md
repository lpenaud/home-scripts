# Home-scripts

A collection of my personal home automation scripts.

## File tree

- `docs`: Documentation
- `lib`: Re-usable code
- `scripts`: Bash launchers
- `src`: Application implementations
- `services`: Systemd services

## Applications

### Shelly

A webhook receiver that gets called by
[Shelly plugs](https://www.shelly.com/fr/products/shelly-plug-m-gen3-white).

It's designed to just run and listen on my local network.

#### Environement variables

- `NTFY_URL`: URL of a [ntfy](https://ntfy.sh/) instance
- `NTFY_TOKEN`: User token
- `NTFY_TIMEOUT`: Connection timeout
- `NTFY_TOPIC`: Notification topic
- `SERVER_HOSTNAME`: Server hostname to bind
- `SERVER_PORT`: Server port to bind
