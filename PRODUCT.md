# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, weighted equally (confirmed):

- Hiring managers and recruiters filling cloud security or cloud engineering roles.
- Hiring managers and recruiters filling senior CyberArk, privileged access management (PAM), or IAM roles.

Both are deciding whether Brad Herrington is worth contacting. They need to find relevant experience, credentials, and proof of hands-on work, then download the resume or send a message.

## Product Purpose

CloudCrafted.dev is Brad Herrington's personal resume and project portfolio. It presents his professional background and is itself a working example of a serverless AWS build. Success means a qualified hiring manager or recruiter gets in touch or takes the resume PDF.

## Positioning

Enterprise PAM depth plus cloud building (confirmed): 15+ years in identity and access management, including CyberArk work at a major defense contractor, from someone who also designs, ships, and runs his own serverless applications on AWS.

## Operating Context

- Live at https://cloudcrafted.dev. Pages: resume (`frontend/index.html`), projects (`frontend/projects.html`), and the ISS Tracker app (`frontend/iss-tracker/`).
- Visitors can also follow links to GitHub (Get-PrivilegedLogic) and LinkedIn.
- Pushing to `main` syncs `frontend/` to S3 and invalidates CloudFront, so every push deploys to production.

## Capabilities and Constraints

- Static HTML, CSS, and JavaScript with no framework or build step.
- Hosted on a private S3 bucket behind CloudFront with Origin Access Control; Route 53 and ACM for domain and TLS.
- Contact form: API Gateway, Lambda (Python), and SES.
- Visitor counter: API Gateway, Lambda (Python), and DynamoDB. API CORS is restricted to the site's domain.
- Resume available as a PDF download.
- Built to stay within the AWS Free Tier; no analytics or tracking.
- Privacy: do not publish employer or client names, a personal email address, phone number, or exact location. The current employer is described as "Major Defense Contractor".

## Brand Commitments

- Name: CloudCrafted.dev, presented as text. A logo was explored and deliberately skipped for simplicity and speed.

## Evidence on Hand

Work results published in `frontend/index.html`:

- Raised a cybersecurity scorecard from 400 to 700 (red to green).
- Scripted Vault Admin permission updates across 7,500+ safes.
- Bulk platform update and license recovery scripts avoided buying additional CyberArk licenses.
- Issued 60+ certificates for vulnerability scanners.
- Supported a data center migration and led an AWS GovCloud feasibility study.

Credentials:

- B.S. Cloud Computing, Western Governors University: completed.
- AWS Solutions Architect – Associate and AWS SysOps Administrator – Associate: completed.
- CyberArk Sentry, CyberArk Defender, and CyberArk Alero Remote Access.
- AWS Certified Cloud Practitioner; CompTIA A+, Network+, Cloud+, and Security+; ITIL 4 Foundations; LPI Linux Essentials.

Projects:

- Cloud Resume (this site), with `docs/architecture.png` and `docs/Retrospective.md`.
- ISS Tracker, a live app in `frontend/iss-tracker/`: plain JavaScript and Leaflet, using public APIs, with no back end of its own.
- Sleuthwork, a daily logic puzzle game at https://sleuthwork.app: React, TypeScript, and Tailwind CSS on S3 and CloudFront, with no back end (checked against its public repo and live site).
- Hybrid Cloud Infrastructure, a WGU capstone connecting a GNS3 network to AWS by Site-to-Site VPN.

Not on hand: testimonials, press, or a dollar figure for the license savings. Do not invent them.

Known conflicts to resolve:

- The resume PDF (`frontend/brad-herrington-resume.pdf`) still lists the degree and both AWS associate certifications as in progress. The site is up to date.
- The resume PDF also credits ISS Tracker with a Python, Lambda, and API Gateway back end. It is plain JavaScript with Leaflet, calling public APIs directly (confirmed). The site is up to date.

## Product Principles

1. Serve both audiences: neither PAM depth nor cloud ability should read as an afterthought.
2. Show proof: tie claims to results, credentials, live projects, or code.
3. Practice what the resume claims: the site should be as secure and well run as the work it describes.
4. Protect privacy: a stronger story never justifies naming an employer or client.
