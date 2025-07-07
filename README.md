# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

bash```
npm start
```

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

```bash
npm test
```

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

```bash
npm run build
```

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

```bash
npm run eject
```

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

# 🚀 GitHub Push & Pull Guide for Shared Server (LLM Essay Feedback Project)

This guide explains how to collaborate on the GitHub repository from a shared server. Follow the steps below to **pull updates**, **make changes**, and **push your work** safely.

---

## ✅ One-Time Setup (Per User)

Each user should configure their Git identity so GitHub can show the correct name on commits.

```bash
git config --global user.name "Your Full Name"
git config --global user.email "your@email.com"
```

## 📦 Cloning the GitHub Repository (First-Time Only)

Run this once to download the repo from GitHub:

```bash
git clone https://github.com/viajati/LLM-Grading-Program-for-Academic-Essays.git
cd LLM-Grading-Program-for-Academic-Essays
```

## 🔄 Daily Workflow: Pull → Edit → Push

### 📥 1. Pull the Latest Changes

**Always do this first before making any edits:**

```bash
git pull origin main
```

**If your local folder was created separately and Git complains about unrelated histories, use:**
```bash
git pull origin main --allow-unrelated-histories --no-rebase
```

### ✍️ 2. Make Your Changes

Edit files, add new features, fix bugs, or organize folders.

> 💡 Example: You can combine feedback files, update logic, or adjust the markdown outputs.

---

### ➕ 3. Stage Your Changes

To add **all changes**:

```bash
git add .
```

Or to add specific files only:
```bash
git add src/cleaner.py feedback/output.md
```

### 📝 4. Commit Your Changes

Write a clear commit message that describes what you changed:

```bash
git commit -m "Combine grammar and structure feedback into single markdown"
```

### ☁️ 5. Push Changes to GitHub

```bash
git push origin main
```
