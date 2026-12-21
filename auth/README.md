# Customer accounts: implementation gate

The account preview in `account.html` deliberately has no form and does not collect credentials. GitHub Pages is static hosting; never put passwords, a Stripe secret key, Supabase service-role key, Google OAuth client secret or customer records in this repository. Do not add a home-page account link until sign-in, recovery and deletion have been tested against the real project.

## Proposed service

Use a client-owned Supabase Auth project for email/password and Google sign-in. Stripe will handle payment separately. A publishable Supabase key in browser code is expected; it is **not** a substitute for Row Level Security on any future data tables. Do not create a customer profile table until its access policies have been designed and tested. Avoid storing delivery addresses or payment details in this static app.

## What Hamza needs to provide

1. Create a Supabase organisation and project owned by the business, invite the developer with limited access, enable email confirmation and configure production email delivery.
2. Configure Google OAuth in Google Cloud and Supabase, including the exact approved redirect URLs for the Pages preview and later custom domain. Store the Google client secret only in the provider dashboard.
3. Choose password requirements, abuse protection, session policy, deletion process and support workflow. Enable provider protections such as rate limits and CAPTCHA as appropriate.
4. Confirm privacy policy, terms, delivery and returns details, including the processing location and retention of customer data.

## Integration and verification before launch

- Implement sign-up, confirmation, password sign-in, Google redirect, sign-out, password reset and account deletion request using the provider SDK. Validate redirects against an allowlist and show generic recovery responses to prevent account discovery.
- Test all flows on desktop and mobile, including invalid credentials, expired links, repeated submissions, redirect failures, cross-device confirmation, session renewal, sign-out and recovery. Test on the real Pages URL and final domain.
- Review provider settings, permissions, email templates and data processing terms. Set restrictive RLS before adding any customer tables. Use a server-side Stripe Checkout integration with webhook verification for orders; no secret or order authority in the browser.
- Only after these checks, link the account page from the storefront and replace the preview with the tested implementation. No promise of zero bugs or legal compliance can be made from a static preview.
