# BuddyAI

One chat that hands each request to the right AI agent, then returns a finished result: an answer, working code, a PDF, a slide deck or an image.

![BuddyAI building a timer page](docs/screenshot.png)

## What it does

| Agent | Result |
| --- | --- |
| Chat | Answers that remember the conversation |
| Coding | Project files with a code view and a live preview |
| PDF | A designed PDF, or answers from a PDF you upload |
| PPT | A PowerPoint deck |
| Vision | A new image, or answers about an image you upload |
| Search | Answers based on web results |

In **Auto** mode, a router agent reads the request and picks the agent.

## How it is built

```mermaid
flowchart LR
  Web[React app] --> Gateway
  Gateway --> Auth[Auth and credits]
  Gateway --> Chat[Chat history]
  Gateway --> Agent[Agents, LangGraph]
  Gateway --> Billing[Billing, Razorpay]
  Auth & Chat & Billing --> Mongo[(MongoDB)]
  Gateway & Auth & Agent --> Redis[(Redis)]
  Agent --> S3[(Amazon S3)]
```

- **Frontend:** React, Redux Toolkit, Tailwind CSS, Vite
- **Backend:** five Node.js and Express services
- **AI:** LangGraph, models through OpenRouter, Gemini embeddings, Tavily search

Only the gateway should be open to the internet. The other services trust the user id it sends them.

## Run it

You need Node.js 22 or newer, Docker and a MongoDB address.

1. Copy each `.env.example` to `.env` beside it and fill it in.
2. For Google sign-in, save your Firebase service account file as `backend/services/auth/serviceAccountKey.json`. The auth service needs this file to start.
3. Start Redis: `docker compose -f backend/docker-compose.yml up -d`
4. Run `npm install` in `backend`, `backend/gateway`, each folder in `backend/services`, and `frontend`.
5. Run `npm run dev` in the gateway, each service and the frontend.

Open http://localhost:5173.

## Deploy

The **BuddyAI deployment** workflow sends the services to Amazon ECS and the frontend to S3 and CloudFront. Start it by hand from the Actions tab after adding the AWS secrets it names.

## Licence

MIT, © 2026 Shabbir Ezzuddin Malegaonwala.
