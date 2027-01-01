# Red Bridge

A hard, turn-based 3D war game that runs in the browser. There are no dice: every forecast is exact, for you and for the enemy.

- A 50-battle campaign on Normal, Hard and Merciless
- Endless flag defence and duels against training rivals
- A friends list, and live friendly battles between two players
- Units from Common to Mythic, with levels, stars, ascension and attachments

## Play it

Open the GitHub Pages link for this repository. You need an internet connection, because the 3D engine (three.js) loads from a CDN.

To run it on your own computer, start a small web server in this folder and open http://localhost:8000:

    python3 -m http.server 8000

Opening `index.html` by double-clicking it also starts the game, but without music and the full sound effects.

## Accounts and saves

Make an account with a username and password, then log in on any device to carry on where you left off. Logins use Firebase Authentication and saves are kept in Cloud Firestore. Each player can reach only their own save. The rules that enforce this are in `firestore.rules`, and have to be published in the Firebase console (Firestore Database, then Rules). Friends and friendly battles stay switched off until they are.

Passwords can't be reset by email, because accounts have no email address.

## Changing the game

`index.html` is put together from the files in `src`. Edit those, then run:

    cd src && bash build.sh

`src/sfx/make.py` makes the sound effects (needs Python with numpy and scipy, and ffmpeg).
