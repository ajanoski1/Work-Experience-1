const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();
  const honeypotFilled = Boolean((req.body.website || '').trim());
  const rawFormLoadedAt = req.body.formLoadedAt;
  const missingOrBlank =
    typeof rawFormLoadedAt !== 'string' ||
    rawFormLoadedAt.trim() === '';

  const loadedAt = missingOrBlank ? NaN : Number(rawFormLoadedAt);
  const elapsedMs = Date.now() - loadedAt;
  const submittedTooSoon =
    missingOrBlank ||
    !Number.isFinite(loadedAt) ||
    elapsedMs < 3000;

  if (honeypotFilled || submittedTooSoon) {
    return res.json({ ok: true });
  }

  if (!name || !email || !message) {
    return res.status(400).json({
      ok: false,
      error: 'Please fill in your name, email and message.'
    });
  }

if (
  typeof rawFormLoadedAt !== "string" ||
  rawFormLoadedAt.trim() === ""
) {
  return res.status(200).send("Thanks, we'll be in touch.");
}

const formLoadedAt = Number(rawFormLoadedAt);

if (!Number.isFinite(formLoadedAt)) {
  return res.status(200).send("Thanks, we'll be in touch.");
}

const elapsedSeconds = (Date.now() - formLoadedAt) / 1000;

if (elapsedSeconds < 3) {
  return res.status(200).send("Thanks, we'll be in touch.");
}
  sendToSupport({ name, email, message });
  return res.json({ ok: true });
});



app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
