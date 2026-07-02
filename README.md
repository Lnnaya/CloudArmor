# CloudArmor — 

CloudArmor is a microservices-based Cloud-Native Application Protection Platform built as a realistic baseline application for a Kubernetes security project. It centralises cloud security posture, infrastructure-as-code checks, container image evidence, and security findings behind a single React dashboard and a JWT-authenticated API gateway.


## Architecture

```text
User Browser
    |
    v
Frontend (React SPA, nginx)
    |
    v  /api/*
API Gateway            (edge JWT verification + routing)
    |
    +--> Auth Service       --> auth-db
    |
    +--> Accounts Service   --> accounts-db
    |
    +--> Findings Service   --> findings-db
    |
    +--> Workload Service
              |
              +--> calls Accounts Service
              +--> calls Findings Service
```

## Services

| Service | Port | Database | Role |
|---|---:|---|---|
| `api-gateway` | 8080 | — | Single entry point. Verifies JWTs and routes requests. |
| `auth-service` | 5001 | `auth-db` | Users and JWT issuance. |
| `accounts-service` | 5002 | `accounts-db` | Cloud and infrastructure inventory. |
| `findings-service` | 5003 | `findings-db` | Security findings and container image evidence. |
| `workload-service` | 5004 | — | Runs baseline checks and records findings across services. |
| `frontend` | 80 | — | React dashboard; nginx proxies `/api` to the gateway. |

## Main features

- JWT login through the API Gateway.
- Cloud/lab account inventory stored in a dedicated database.
- Findings Center with filtering, CSV export, and detail dialogs.
- CSPM baseline scan based on account risk data.
- IaC scanner that reads an uploaded Terraform/Kubernetes text file and detects simple risky patterns.
- Container security page with vulnerability evidence and report dialogs.
- K3s manifests with readiness/liveness probes and resource requests/limits.
- Local-image workflow suitable for an offline or sovereign lab environment.



## Technologies used

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express.js
- Authentication: JWT
- Databases: PostgreSQL
- Containers: Docker
- Orchestration: Kubernetes / K3s
