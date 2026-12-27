# AI Notes to Action Planner - My Day Organiser

Live app: https://thandeka-lubisi1.github.io/ai-notes-action-planner/

## The problem I was solving
When I apply for jobs, study and plan personal things, my notes are messy. One note can have a job deadline, a person to call, and something to pay. I forget who must do what, and by when.

I built this for myself: paste messy notes, or speak a voice note, and it turns them into a clear summary and a to-do list I can follow.

## What it does
1. Paste notes, or tap **Speak Voice Note** and talk. Your voice becomes text in the box.
2. Tap **Analyse Notes**.
3. It gives a short summary.
4. It extracts action items with owner, due date and priority where the text gives them.
5. It groups actions into Jobs, Study, Personal and Money.
6. Tap Overdue, Today, Upcoming or Done boxes to filter tasks. Tap again to see all.
7. Tick a task when done, or delete it with the Delete button.
8. Tasks stay saved in the browser across all your notes.

## How it works
- Voice uses the browser Speech Recognition API (`en-ZA`), best in Chrome. No audio is uploaded by my code.
- If a Gemini API key is pasted, Gemini analyses the notes. The key is used only in the browser and is never saved in this repo.
- If no key is pasted, JavaScript rules run instead, so anyone can test it free: action words like send, call, submit, pay; dates like Friday, tomorrow, 8 January; urgent words make priority High.
- If no owner is found, owner is "Me". If no date is found, it shows "No date" instead of inventing one.

## Decisions I made and why
- **Voice + paste:** Sometimes typing is slow, speaking is faster.
- **Groups instead of one long list:** Job deadlines must not get lost with personal tasks.
- **Honest missing details:** Guessing a wrong owner or date is worse than showing Me / No date.
- **Saved in browser:** Simple for a mini project, no login needed yet.

## How I used AI to build it
I used AI to help plan, write JavaScript and test notes. I checked the output myself, changed keywords for South African job hunting, and fixed layout and filtering bugs I found while testing.

## One place AI got it wrong
AI first treated every sentence with a name as a task, even information sentences that were not tasks. I fixed it by requiring an action word like send, call or submit before creating a to-do. Later, a new version removed the Delete button and Done/Upcoming filtering, and squeezed task text into a narrow column. I tested, found it, and fixed the JavaScript and CSS.

## Sample notes I tested
1. "Thandeka must send CV by Friday, urgent. Prepare for interview tomorrow."
2. "Study JavaScript assignment due 15 January. Ask lecturer about marks."
3. "Pay rent on 1 February. Call mom tomorrow."

## How to run it
Open the live link, or open `index.html` in Chrome. No install needed. Allow microphone for voice.

## What I would improve with more time
- Upload an old WhatsApp voice note file and transcribe it with an AI API.
- Login and database so tasks sync between phone and laptop.
- Reminders before due dates.

## Built with
HTML, CSS, JavaScript, Web Speech API, Google Gemini (optional), GitHub Pages
