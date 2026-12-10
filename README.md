# TestPilot AI

TestPilot AI is an AI-assisted software testing and bug tracking platform.

## Planned technology stack

- MongoDB
- Express.js
- React.js
- Node.js

## Development status

The initial MERN scaffold is in place. The React/Vite starter and Express API
health endpoint are runnable; application features and the MongoDB connection
are not implemented yet.

## Running locally

Start the backend from `server`:

```sh
npm install
npm run dev
```

Start the frontend from `client` in a separate terminal:

```sh
npm install
npm run dev
```

The backend reads optional local configuration from `server/.env`. Use
`server/.env.example` as a starting point.
