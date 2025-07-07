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
