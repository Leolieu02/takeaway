# 🚀 Stripe Test Account Oppsett - Komplett Guide

En enkel guide for å komme i gang med Stripe betalinger på din takeaway-side.

## 📋 Hva trenger du?

- En Stripe-konto (gratis å registrere)
- 5 minutter for oppsett
- Ingen kodereerfaring nødvendig for grunnleggende oppsett

## 🎯 Steg 1: Opprett Stripe Test-konto

### Registrer deg hos Stripe

1. **Gå til [stripe.com](https://stripe.com)**
2. **Klikk "Start now" eller "Get started"**
3. **Fyll ut registreringsskjemaet:**
   - E-post
   - Fullt navn
   - Land: Norge
   - Passord

4. **Verifiser e-posten din**

### Aktiver Test-modus

1. **Logg inn på [Stripe Dashboard](https://dashboard.stripe.com)**
2. **Sørg for at du er i "Test mode"** (øverst til høyre)
   - Du skal se "Test mode" med en toggle-knapp
   - Hvis ikke, klikk på toggle for å aktivere test-modus

## 🔑 Steg 2: Finn dine API-nøkler

### Publishable Key (Offentlig nøkkel)

1. **Gå til "Developers" → "API keys"** i Stripe Dashboard
2. **Under "Standard keys" → finn "Publishable key"**
3. **Klikk "Reveal test key token"**
4. **Kopier nøkkelen** (starter med `pk_test_`)

### Secret Key (Hemmelig nøkkel)

1. **På samme side, finn "Secret key"**
2. **Klikk "Reveal test key token"**
3. **Kopier nøkkelen** (starter med `sk_test_`)

## ⚙️ Steg 3: Konfigurer din Next.js-app

### Opprett .env.local fil

I roten av prosjektet ditt, opprett eller rediger `.env.local`:

```bash
# Stripe Test Keys
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_din_publiserte_nøkkel_her
STRIPE_SECRET_KEY=sk_test_din_hemmelige_nøkkel_her
```

**⚠️ Viktig:** 
- Aldri publiser den hemmelige nøkkelen
- `.env.local` er automatisk ignorert av Git
- Bruk kun test-nøkler under utvikling

### Restart din utviklingsserver

```bash
npm run dev
# eller
yarn dev
```

## 🧪 Steg 4: Test betalingene

### Test-kortnumre som alltid fungerer

```
# Visa - Suksess
4242 4242 4242 4242

# Visa - Krever 3D Secure  
4000 0000 0000 3220

# Mastercard - Suksess
5555 5555 5555 4444

# American Express - Suksess
3782 822463 10005
```

### Testdetaljer for kort

- **Utløpsdato:** Hvilken som helst fremtidig dato (f.eks. 12/28)
- **CVC:** Hvilket som helst 3-sifret nummer (f.eks. 123)
- **Postnummer:** Hvilket som helst gyldig postnummer

### Test-kortnumre som feiler

```
# Kortet avslås
4000 0000 0000 0002

# Utilstrekkelige midler
4000 0000 0000 9995

# Utløpt kort
4000 0000 0000 0069
```

## 🔄 Steg 5: Sett opp Webhooks (Valgfritt)

Webhooks lar Stripe informere din app når betalinger er fullført.

### Opprett webhook

1. **Gå til "Developers" → "Webhooks"** i Stripe Dashboard
2. **Klikk "Add endpoint"**
3. **Endpoint URL:** `https://din-side.com/api/webhooks/stripe`
   - For lokal testing: Bruk [ngrok](https://ngrok.com) eller lignende
4. **Velg events:**
   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`

### Webhook Secret

1. **Etter å ha opprettet webhook, klikk på den**
2. **Finn "Signing secret"**
3. **Klikk "Reveal"**
4. **Legg til i .env.local:**

```bash
STRIPE_WEBHOOK_SECRET=whsec_din_webhook_secret_her
```

## 🌐 Test lokalt med ngrok (For webhooks)

### Installer ngrok

```bash
# macOS med Homebrew
brew install ngrok

# Eller last ned fra ngrok.com
```

### Start ngrok

```bash
# Start din Next.js app på port 3000
npm run dev

# I et nytt terminalvindu
ngrok http 3000
```

### Bruk ngrok URL

- Kopier HTTPS URL fra ngrok (f.eks. `https://abc123.ngrok.io`)
- Bruk denne som webhook URL: `https://abc123.ngrok.io/api/webhooks/stripe`

## 🔧 Feilsøking

### "Invalid API key provided"

- **Løsning:** Sjekk at du har kopiert hele nøkkelen riktig
- **Sjekk:** At du bruker test-nøkkel (starter med `pk_test_` og `sk_test_`)

### "No such customer"

- **Løsning:** Dette er normalt i test-modus
- **Test:** Bruk test-kortnumrene oppgitt over

### Webhook ikke mottatt

- **Sjekk:** At webhook URL er riktig
- **Test:** At ngrok kjører (hvis lokal testing)
- **Verifiser:** At webhook secret er riktig konfigurert

### Betalinger ikke synlige

- **Sjekk:** At du er i test-modus i Stripe Dashboard
- **Se:** Under "Payments" → "Overview" for test-transaksjoner

## 📊 Overvåk betalinger

### Stripe Dashboard

1. **Gå til "Payments" → "Overview"**
2. **Se alle test-betalinger her**
3. **Klikk på individuelle betalinger for detaljer**

### Logs

- **Webhook logs:** Se under "Developers" → "Webhooks" → din webhook
- **API logs:** Under "Developers" → "Logs"

## 🎯 Når du er klar for produksjon

### Aktiver Live-modus

1. **Toggle til "Live mode"** i Stripe Dashboard
2. **Fullfør "Activate account" prosessen**
3. **Oppgi forretningsinformasjon og bankdetaljer**

### Oppdater environment variabler

```bash
# Produksjon
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_din_live_publiserte_nøkkel
STRIPE_SECRET_KEY=sk_live_din_live_hemmelige_nøkkel
STRIPE_WEBHOOK_SECRET=whsec_din_live_webhook_secret
```

### Oppdater webhook URL

- Endre fra test URL til din produksjons-URL
- Opprett ny webhook for live-modus hvis nødvendig

## 💰 Priser og gebyrer

### Test-modus
- **Helt gratis** - ingen gebyrer for testing

### Live-modus (Norge)
- **Europeiske kort:** 1.4% + 2 kr per transaksjon
- **Ikke-europeiske kort:** 2.9% + 2 kr per transaksjon
- **Ingen oppsetts- eller månedlige gebyrer**

## 📞 Hjelp og support

### Stripe-ressurser

- **[Stripe Dokumentasjon](https://stripe.com/docs)**
- **[Stripe Support](https://support.stripe.com/)**
- **[API Referanse](https://stripe.com/docs/api)**

### Testing-verktøy

- **[Stripe CLI](https://stripe.com/docs/stripe-cli)** - For avansert testing
- **[Webhook Testing](https://stripe.com/docs/webhooks/test)** - Test webhooks lokalt

---

## ✅ Du er ferdig!

🎉 **Gratulerer!** Du har nå et fungerende Stripe betalingssystem.

### Neste steg:
1. **Test grundig** med alle test-kortnumrene
2. **Verifiser** at webhooks fungerer (hvis aktivert)  
3. **Gå live** når du er klar!

Din takeaway-side er nå klar til å ta imot betalinger trygt og sikkert! 🚀 