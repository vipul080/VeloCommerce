# Deploying to Oracle Cloud

The whole stack runs on one Oracle Cloud Always Free VM with Docker Compose:

```text
Browser ──HTTPS──> Caddy (React app, automatic HTTPS)
                     └── /api, /swagger-ui, /v3/api-docs ──> Spring Boot ──> PostgreSQL
                                                                      └──> Redis
```

Only Caddy is exposed (ports 80 and 443). PostgreSQL and Redis are reachable only inside Docker's network.

Live: https://140-245-202-165.sslip.io (API docs at `/swagger-ui/index.html`).

## 1. Create the VM (Oracle Cloud console)

1. **Compute → Instances → Create instance**
   - Image: **Canonical Ubuntu 24.04**
   - Shape: **VM.Standard.E2.1.Micro** (AMD, 1 GB RAM, Always Free). This is what runs today.
     **VM.Standard.A1.Flex** (Ampere) is also free and roomier, but often "out of capacity".
   - SSH keys: paste your public key (`ssh-keygen -t rsa -b 4096 -f ~/.ssh/oracle-velocommerce`)
2. In the instance's **subnet → Security List → Add Ingress Rules**, allow source `0.0.0.0/0`, TCP,
   destination ports **80,443**.
3. Note the instance's **public IP address**.

## 2. Pick an address

Caddy needs a hostname to get a free HTTPS certificate from Let's Encrypt:

- **No sign-up:** `<ip-with-dashes>.sslip.io`, e.g. `140-245-202-165.sslip.io`. This always resolves to that IP.
- **Custom name:** a free [duckdns.org](https://www.duckdns.org) subdomain pointed at the IP.

## 3. Deploy

From the repository root in Git Bash:

```bash
deploy/deploy.sh ubuntu@<vm-ip> ~/.ssh/oracle-velocommerce <address>
```

The script:

1. builds the backend jar and the React app **on your machine** (a 1 GB VM can't run Maven),
2. uploads them with the Compose files,
3. installs Docker, opens the VM's own firewall for 80/443 and adds 2 GB swap (first run only),
4. generates the database password and JWT secret **on the server** (in `~/velocommerce/.env`), and
5. starts the stack.

Run the same command again to deploy updates; the server keeps its secrets and data. Memory limits in
`docker-compose.yml` are sized for the 1 GB VM.

## Demo mode

`DEMO_MODE=true` (the default here) seeds sample products into an empty catalogue and enables the
**Try the demo** button, which signs visitors in as a shared demo customer, with no sign-up needed.

## Useful commands on the server

```bash
ssh -i ~/.ssh/oracle-velocommerce ubuntu@<vm-ip>
cd ~/velocommerce
sudo docker compose ps                 # service status
sudo docker compose logs -f backend    # backend logs
sudo docker compose restart backend
```
