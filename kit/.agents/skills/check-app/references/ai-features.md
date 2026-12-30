# AI features

## Decide first
- Can simple rules do it? They are cheaper, faster and give the same answer every time. Use AI for what rules cannot do.
- What happens when the answer is wrong? For anything important, a person decides, and AI only suggests.
- Which data may be sent to the provider? Read its current rules about storing and training.
- Cost for one action x users x days. Set a limit for each user and for the whole app.

## Build
- Call the model from your server. The key never goes into an app or website.
- Send only what is needed. Remove secrets and private data first.
- Ask for a fixed structure, using the provider's official feature for that, and check it with code. Treat the answer like user input.
- Plan for: timeout, limit reached, refusal, cut-off answer, wrong format. Offer a way without AI.
- Show progress, let the user stop, edit and try again. Mark AI content and show sources when facts matter.
- Save answers for the same input when that is correct.
- Keep the prompt in one file with a version, separate from user text.
- Actions by AI: smallest possible permissions, a limit on steps and money, a yes from a person before anything that cannot be undone.
- Read the current official docs for model names, prices and settings. Never write them from memory.

## Usual bugs
- Text in a document, web page or message gives the model new orders. You cannot prevent this fully with a prompt, so limit what the model is able to do.
- AI output goes straight into HTML, SQL or a command.
- Invented facts, links or numbers shown as certain.
- One user's conversation appears for another.
- A loop that calls the model again and again and creates a large bill.

## Check
- Make 20 to 50 real examples with the expected result, including hard, empty, very long, other languages and attacks. Run them again after every change of prompt or model, and count.
- Judge the rules (right category, no invented field), not the exact words.
- Turn the provider off. Measure cost and waiting time.
