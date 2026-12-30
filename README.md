# StayFinder – Day 1 frontend

A responsive PG and hostel discovery frontend built with React, Vite and React Router.

## Included in this starter
- Landing page with location and stay-type search
- Search results with working filters
- Property detail pages
- Login and registration UI placeholders
- Owner dashboard preview
- Admin dashboard preview
- Responsive desktop and mobile layouts
- Sample listing data and remote demo photography

> Important: This is a frontend-only Day 1 starter. Listings are sample data. Login, roles, property creation, contact workflows and data persistence are not connected yet. Cognito, API Gateway, Lambda, DynamoDB and Terraform are planned for later phases.

## Requirements
- Node.js 18.18+ (Node.js 20 LTS recommended)
- npm
- VS Code

## Run locally
```bash
# 1. Open the StayFinder folder in VS Code
# 2. Open Terminal in VS Code
npm install
npm run dev
```
Open the local URL printed by Vite, usually http://localhost:5173.

## Build check
```bash
npm run build
```
The production build is created in `dist/`.

## Routes
- `/` – Home
- `/search` – Search and filter stays
- `/property/:id` – Property details
- `/login` – Sign in placeholder
- `/register` – Registration placeholder
- `/owner` – Owner dashboard preview
- `/admin` – Admin dashboard preview

## Next phases
1. Terraform-managed S3 hosting and private image storage
2. DynamoDB tables and indexes
3. Lambda Python API functions
4. API Gateway routes and CORS
5. Cognito user pool, app client and role authorization
6. Frontend integration, deployment and cost monitoring

## Cost and security notes
- Do not put AWS access keys, Cognito secrets or other credentials in frontend source.
- Do not make the property-photo bucket public just to display images. Later use controlled access or suitable public delivery architecture.
- Set AWS billing alerts and review Free Tier eligibility before deploying resources.
- No AWS resources are created by this frontend starter.
