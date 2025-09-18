## GitHub Copilot Chat

- Extension Version: 0.27.3 (prod)
- VS Code: vscode/1.100.3
- OS: Mac

## Network

User Settings:
```json
  "github.copilot.advanced.debug.useElectronFetcher": true,
  "github.copilot.advanced.debug.useNodeFetcher": false,
  "github.copilot.advanced.debug.useNodeFetchFetcher": true
```

Connecting to https://api.github.com:
- DNS ipv4 Lookup: 20.87.245.6 (1 ms)
- DNS ipv6 Lookup: ::ffff:20.87.245.6 (8 ms)
- Proxy URL: None (20 ms)
- Electron fetch (configured): HTTP 403 (28 ms)
- Node.js https: HTTP 403 (37 ms)
- Node.js fetch: HTTP 403 (58 ms)
- Helix fetch: HTTP 403 (181 ms)

Connecting to https://api.individual.githubcopilot.com/_ping:
- DNS ipv4 Lookup: 140.82.113.22 (7 ms)
- DNS ipv6 Lookup: ::ffff:140.82.113.22 (2 ms)
- Proxy URL: None (1 ms)
- Electron fetch (configured): HTTP 200 (777 ms)
- Node.js https: HTTP 200 (772 ms)
- Node.js fetch: HTTP 200 (796 ms)
- Helix fetch: HTTP 200 (799 ms)

## Documentation

In corporate networks: [Troubleshooting firewall settings for GitHub Copilot](https://docs.github.com/en/copilot/troubleshooting-github-copilot/troubleshooting-firewall-settings-for-github-copilot).