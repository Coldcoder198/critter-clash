# Critter Clash

A multiplayer quiz battle game. One person hosts and gets a 6-digit code; anyone can join from any browser (phone, tablet, laptop) with that code. No accounts needed for players.

## What's in this folder

Four files, no folders:
- `server.js` — the game server (serves the page and runs the live game rooms)
- `index.html` — the game itself
- `package.json` — tells the host what to install and how to start it
- `README.md` — these instructions

## Put it online for free (Render, about 10 minutes)

### 1. Put the files on GitHub
1. Make a free account at https://github.com and click **New repository**. Name it `critter-clash`, leave it Public, and click **Create repository**.
2. On the next page click **uploading an existing file**.
3. Click **choose your files** and select all four files: `server.js`, `index.html`, `package.json` and `README.md` (hold Ctrl to pick several at once). No folders needed.
4. Click **Commit changes**.

### 2. Run it on Render
1. Go to https://render.com and sign up with your GitHub account.
2. Click **New → Web Service** and pick your `critter-clash` repository.
3. Settings:
   - Language: **Node**
   - Build command: `npm install`
   - Start command: `npm start`
   - Instance type: **Free**
4. Click **Create Web Service**. After a couple of minutes Render shows your address, something like `https://critter-clash-ab12.onrender.com`. That's your game. Share it with anyone.

### Good to know about the free plan
- If nobody uses it for 15 minutes it goes to sleep. The next visit wakes it up but can take up to a minute. **Open the site yourself a minute or two before you play.** While a game is going it stays awake.
- Render may restart free servers now and then. A game in progress would end; just host a new one.
- Render's $7/month Starter plan removes the sleeping, if you ever need that.

### Changing the game later
Edit the file on GitHub (open it, click the pencil, **Commit changes**). Render rebuilds automatically within a couple of minutes.

## Run it on your own computer instead (same wifi only)
1. Install Node.js from https://nodejs.org (version 18 or newer).
2. In this folder run `npm install` and then `npm start`.
3. Open http://localhost:3000. Other people on the same wifi can join at `http://YOUR-COMPUTER'S-IP:3000`. Some school and office networks block this.

## How to play
- **Edit questions** to make your set (it saves in the host's browser). You can paste many at once: `Question | right answer | wrong | wrong | wrong`.
- **Host a game**: pick a game mode, then "first to a goal" or "most points when time runs out", open the lobby and read out the code.
- **Join a game**: enter the code and a nickname, pick a critter, wait for the host to start.
- **Practice solo** lets you try any mode on your own.

## Game modes
- **Swarm Survival** — move with arrow keys / WASD or drag on a touchscreen; your critter attacks on its own. Collect gems for XP. Each level-up asks a question; right answers give +10 XP and an upgrade.
- **Gem Grab** — each right answer opens a chest: gems, a jackpot, a trap that loses 25%, or a chance to steal 20% of another player's gems or swap totals with them.
- **Tower Defense** — answer questions for coins, tap the grass to build towers (Pea Shooter, Frost Puff, Boom Berry) and tap a tower to upgrade it. Points for every monster stopped. If your base falls, answer a question to rebuild it.
- **Racer** — every right answer moves you one step down a shared track; three in a row moves you two. First to the finish line wins.
- **Fishing Frenzy** — every right answer casts your line. Fish range from Mud Minnows to the rare Crown Koi; sometimes a Frenzy doubles your next three catches. Heaviest total wins.
