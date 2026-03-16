# Splash Wars

A multiplayer .io game where you control a ship, shoot enemies, and paint territory to climb the rankings.

I built this when I was a teenager and it ran at splashwars.io for a while. There are plenty of decisions in here that I'd do very differently today. But it was a fun project and I learned a lot from it, so I figured I'd put it out there rather than let it sit on my hard drive.

## Tech stack

- **Backend:** Node.js, Express, MongoDB, uWebSockets
- **Frontend:** TypeScript, Preact, Redux, Canvas
- **Game engine:** A custom "Gamux" engine. It would run redux in the backend and the frontend, as a way to share code.

## Running it

Honestly, I don't fully remember the setup process. But here's what I'd try:

1. You'll need Node.js and MongoDB installed
2. `cp .env.example .env` and fill in your own values
3. `yarn install`
4. `yarn build` for the client, `yarn start` for the server
5. Check scripts/deploy_master.sh for an example of the original deployment. It's all hardcoded and won't work for contributors, but maybe it will help getting this thing running again.

The `.env.example` has placeholder values for various third-party services (analytics, push notifications, error tracking, etc). Most of these are optional — the game should run without them.

Fair warning: the dependencies are old (Node 8 era, TypeScript 2.x) so you may need to wrestle with things to get it running on a modern setup. I probably won't have time to help debug setup issues, but feel free to open an issue if you get stuck and maybe someone else in the community can help.

## A personal note

Thanks to all the people who reached out to ask for this, and I'm sorry I didn't upload earlier. I really never thought that someone out there would still remember the game, but it makes me incredibly happy that someone cares. 

I really did put thousands of hours into this project back then, and I feel really nostalgic and weird when I think about these times. It was a time in my life where I thought I could achieve anything I wanted if I just worked hard enough. So that's all I did, I worked on this thing for as long as I could, no matter what. Looking back, I neglected lots of relationships that mattered a lot to me. 

So if you care enough to be reading this: work hard, but don't forget to be kind to people. Especially the people who are kind to you. May this code/project be a reminder that hard work can bring you amazing things in life, but at the end of the day, your time with your friends, family, and partners is finite, while the code you write or work you produce will always be there.

I'm still pursuing my own gamedev journey, and today I'm working on a new card game called Soulsworn (it's on Steam if you'd like to check it out).

A sincere thank you to Ari, Letititi, AK, Luizard, Arturing, Andeer, JV, Lancelot, Pazuzu, Ruhanity, Dex, all of my amazing colleagues at the time, and everyone else who was a part of my journey while building this. I may not have known back then, but I do miss all of you deeply. I wouldn't mind having one less feature in this codebase if it meant I could've spent more time with all of you.

## License

MIT
