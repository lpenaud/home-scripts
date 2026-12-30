# Home-scripts

A collection of my personal home automation scripts.

## File tree

- `docs`: Documentation
- `lib`: Re-usable code
- `scripts`: Bash launchers
- `src`: Applications implementations
- `services`: Systemd services

## To do

- [x] Add a context between routes on the router.
- [ ] Migrate ntfy PAM script
      [lpenaud/deno-ntfy](https://github.com/lpenaud/deno-ntfy)
- [ ] Migrate [lpenaud/deno-caddy](https://github.com/lpenaud/deno-caddy)
- [ ] Migrate [lpenaud/deno-shelly](https://github.com/lpenaud/deno-shelly)
- [x] Migrate
      [lpenaud/transmission-rpc](https://github.com/lpenaud/transmission-rpc)

## Applications

### Shelly

A webhook receiver that gets called by
[Shelly plugs](https://www.shelly.com/fr/products/shelly-plug-m-gen3-white).

It's designed to just run and listen on my local network.

#### Environement variables

- `NTFY_URL`: URL of a [ntfy](https://ntfy.sh/) instance, **required**.
- `NTFY_TOKEN`: User token, **required**.
- `NTFY_TIMEOUT`: Connection timeout in millisecondsm, by default _10 seconds_.
- `NTFY_TOPIC`: Notification topic, **required**.
- `SERVER_HOSTNAME`: Server hostname to bind, by default _any address_.
- `SERVER_PORT`: Server port to bind, by default _8000_.
