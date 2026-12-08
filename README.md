# Διαπροσωπική Επικοινωνία: ιστοσελίδα

Στατική ιστοσελίδα (HTML, CSS, JavaScript) για τα προγράμματα επιμόρφωσης
«Διαπροσωπική Επικοινωνία» του Πανεπιστημίου Ιωαννίνων. Δεν χρειάζεται build
ούτε βάση δεδομένων: ό,τι υπάρχει στον φάκελο `public_html/` είναι η σελίδα.

```
public_html/
├── index.html          Αρχική σελίδα
├── programma-1.html    Πρόγραμμα: Οικογένεια, Προσωπικές και Κοινωνικές Σχέσεις
├── programma-2.html    Πρόγραμμα: Επαγγελματική Επικοινωνία
├── css/style.css
├── js/main.js
└── images/
```

## Δοκιμή τοπικά

Από τον φάκελο `public_html`:

```
python -m http.server 8000
```

και άνοιγμα του http://localhost:8000

## Δημοσίευση

### Επιλογή Α: GitHub Pages (προτείνεται)

Το repository περιέχει ήδη το `.github/workflows/pages.yml`, που δημοσιεύει
αυτόματα τον φάκελο `public_html` σε κάθε push στο `main`.

1. Στο GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push στο `main` (ή **Actions → «Δημοσίευση στο GitHub Pages» → Run workflow**).
3. Μετά από 1–2 λεπτά η σελίδα είναι στο
   `https://<λογαριασμός>.github.io/<όνομα-repository>/`.

Με δωρεάν λογαριασμό GitHub, το repository πρέπει να είναι **public**.

### Επιλογή Β: Netlify ή Cloudflare Pages (και με private repository)

Σύνδεση του repository στην υπηρεσία, χωρίς build command, με φάκελο
δημοσίευσης (publish / output directory) το **`public_html`**.
Για το Netlify η ρύθμιση υπάρχει ήδη στο `netlify.toml`.

## Δικό μας domain (π.χ. `example.gr`)

1. Στο GitHub: **Settings → Pages → Custom domain**: γράφουμε το domain και πατάμε Save.
2. Στον πάροχο του domain (DNS) προσθέτουμε:
   - για το σκέτο domain (`example.gr`), τέσσερις εγγραφές **A**:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - για το `www`, μία εγγραφή **CNAME** προς `<λογαριασμός>.github.io`
3. Όταν το GitHub επιβεβαιώσει το domain (μπορεί να πάρει έως και λίγες ώρες),
   ενεργοποιούμε το **Enforce HTTPS**.

Οι διευθύνσεις IP είναι του GitHub Pages. Καλό είναι να ελέγξετε ότι
ισχύουν ακόμα στην τεκμηρίωση του GitHub («Managing a custom domain for
your GitHub Pages site»).

## Πνευματικά δικαιώματα εικόνων

- Φωτογραφίες Πανεπιστημίου: Noc uoi, Wikimedia Commons, CC BY-SA 3.0 (τροποποιημένες).
- Εικονογραφήσεις: Afieq Abdillah και maulana ahmad, Unsplash (Unsplash License).

Οι αναφορές υπάρχουν στο footer κάθε σελίδας και πρέπει να παραμείνουν.
