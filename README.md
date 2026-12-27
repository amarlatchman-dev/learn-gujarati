# Learn Gujarati

Conversation-first Gujarati, a few minutes at a time. No reading or writing required.

## Who it's for

- **New learners** who want enough to get by with friends and family. They hear two phrases, say them, get a quick check, then use them in a short conversation.
- **Heritage speakers** who grew up hearing it and lost it. They try to remember each phrase first, and only practise what they'd forgotten.

## Run it

Needs [Node.js](https://nodejs.org). There is nothing to install.

```
node serve.mjs
```

Then open http://localhost:4173. Run the tests with `node --test`.

## Audio

For each phrase the app uses the first of these it finds:

1. A recording you made in the phrasebook, such as a grandparent's voice
2. A Gujarati voice in the browser (Microsoft Edge usually has one)
3. A Hindi voice reading the same sounds, which is close but not exact

Recordings and progress stay in your browser.

## Feedback

Every phrase has a **Suggest a fix** button, and the phrasebook has **Suggest a new phrase**. Suggestions go out through the phone's share menu, as copied text, or as a public GitHub issue. The app itself collects nothing.

## Changing the lessons

All phrases and conversations are in `content.js`. The Gujarati has not yet been checked by a fluent speaker, so please have one review it before sharing the app widely.
