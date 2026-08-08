# DevBlog API Submission Checklist

## Before uploading to GitHub

1. Extract the project ZIP.
2. Confirm that `package.json` is at the repository root.
3. Do not upload `node_modules`, `.env` or `coverage`; `.gitignore` excludes them.
4. Run `npm install` to verify dependency installation.
5. Copy `.env.example` to `.env` and set a development secret.
6. Run `npm run check`.
7. Run `npm start` and verify `/api/health` and `/api/docs`.

## GitHub upload

```bash
git init
git add .
git commit -m "Complete Node.js Express Blog API capstone"
git branch -M main
git remote add origin <your-repository-url>
git push -u origin main
```

If the repository already exists, copy the project contents into its root before committing. Avoid an unnecessary nested folder; hosting services must be able to find `package.json` at the configured Base directory.

## Mentor evidence

- Repository link opens without access restrictions.
- README renders its architecture diagram and evidence images.
- GitHub Actions shows a passing API quality-check workflow.
- Swagger UI opens locally or on the deployment URL.
- Postman collection imports successfully.
- Register, login, post CRUD and comment CRUD can be demonstrated.
- The deployment health endpoint returns HTTP 200.

## Render deployment verification

- Build command: `npm ci`
- Start command: `npm start`
- Health check: `/api/health`
- `NODE_ENV`: `production`
- `JWT_SECRET`: secure value, not the example value
- Functions directory: leave blank

## Final quality confirmation

- 18 automated tests pass.
- Coverage thresholds pass.
- ESLint reports no errors.
- `.env` is not committed.
- No personal or student information appears in source or documentation.
- All assignment requirements are mapped in the README.
