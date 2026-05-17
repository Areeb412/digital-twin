# Environment Variables & Tool Placeholders — FILLED

## AWS Lambda Environment Variables
Go to: AWS Console → Lambda → your function → Configuration → Environment Variables

```
OPENROUTER_API_KEY   → sk-or-v1-xxxx         (from openrouter.ai — get yours there)
MODEL_NAME           → google/gemini-2.0-flash-exp:free
CALENDLY_LINK        → https://calendly.com/areeb-sajid   (create your Calendly account with this handle or update)
SMTP_USER            → areeb.sajid1@gmail.com
SMTP_PASS            → [Gmail App Password — NOT your main password]
                       Go to: Gmail → Google Account → Security → 2-Step Verification
                       → App Passwords → Generate for "Mail" → paste 16-char code here
LINKEDIN_URL         → https://linkedin.com/in/muhammad-rana-areeb-sajid
MEMORY_BUCKET        → [your existing S3 bucket name — already set from Day 1-5]
```

## Filled Placeholders in tools.py

Replace ALL instances of these placeholders in tools.py:

| Placeholder | Replace With |
|-------------|-------------|
| `[YOUR NAME]` | `Muhammad Rana Areeb Sajid` (or `Areeb` in casual contexts) |
| `[YOUR-LINK]` in Calendly | `areeb-sajid` (or your actual Calendly username) |
| `[YOUR LINKEDIN URL]` | `https://linkedin.com/in/muhammad-rana-areeb-sajid` |
| `[YOUR_NAME]_CV.pdf` in email attachment | `Areeb_Sajid_CV.pdf` |
| `[YOUR PUBLIC CV LINK]` (fallback) | `https://d1d2o6ormomas3.cloudfront.net/resume.pdf` |

## Filled book_meeting() response string
```python
return (
    f"I've logged your request and notified Areeb right now on his phone! "
    f"Here is the direct booking link — pick any time that works: {CALENDLY_LINK}"
)
```

## Filled send_resume() email body
```python
body = (
    f"Hi {recruiter_name},\n\n"
    f"Thanks for your interest! Areeb Sajid's CV is attached.\n\n"
    f"Areeb has been notified and will follow up shortly.\n"
    f"You can also book a call directly: {CALENDLY_LINK}\n\n"
    f"Best,\nAreeb Sajid's AI Twin\n"
    f"areeb.sajid1@gmail.com | +92 302 8673727"
)
```

## Filled send_resume() attachment filename
```python
part.add_header("Content-Disposition", 'attachment; filename="Areeb_Sajid_CV.pdf"')
```

## Filled send_resume() fallback error message
```python
return (
    f"I had a small hiccup sending the email automatically. "
    f"You can download Areeb's CV here: https://d1d2o6ormomas3.cloudfront.net/resume.pdf "
    f"or book a call and Areeb will send it personally: {CALENDLY_LINK}"
)
```

## Bundle Your Resume PDF
```bash
# Copy your compiled resume PDF into the backend folder before deploying
cp ~/Downloads/Areeb_Sajid_CV.pdf twin/backend/resume.pdf
```
The existing GitHub Actions workflow will automatically zip it into the Lambda deployment package.
