# HOS Self-Service Kiosk

Nuxt 4 kiosk-style web app for self-service check-in, recovery, invoice preview, mock payment, and passcode delivery.

## Features

- Full-screen touch-friendly kiosk UI
- Reservation and recovery entry flows
- Pinia state management with guarded route flow
- Mock invoice generation and payment processing
- Browser-side PDF downloads for invoice and passcode confirmation
- Inactivity timeout with reset back to the welcome screen
- Responsive layout optimized for kiosk displays

## Run locally

```bash
npm install
npm run dev
```

The app runs by default at `http://localhost:3000`.

## Main routes

- `/` welcome screen
- `/details` customer details flow
- `/recovery` forgot passcode / lost card flow
- `/invoice` invoice preview
- `/payment` mock payment terminal
- `/success` completion and downloads

## Notes

- This project uses mock data only.
- Payment is simulated in the browser.
- PDFs are generated client-side with `jspdf`.
